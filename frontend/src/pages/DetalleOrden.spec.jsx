import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import DetalleOrden from "./DetalleOrden";
import { respuestaDePrueba } from "../test/tokens";

afterEach(() => {
  vi.restoreAllMocks();
});

const boletaRecibida = {
  id: 41, fecha: "2026-12-06T10:15:30", usuarioId: null, nombreCliente: "Juan Pérez",
  correoCliente: "juan@correo.cl", rutCliente: "12345678-5", estado: "RECIBIDA", total: 21970,
  items: [
    { codigo: "MC001", nombre: "Cemento Polpaico gris 25 kg", precioUnitario: 5990, cantidad: 2, subtotal: 11980 },
    { codigo: "PT001", nombre: "Pintura látex interior 1 galón blanco", precioUnitario: 9990, cantidad: 1, subtotal: 9990 },
  ],
};

// Simula ms-ventas: GET devuelve la boleta; PATCH responde la boleta con el estado pedido;
// DELETE responde 204. "respuestaCambio" permite simular un error en el PATCH o el DELETE.
function simularApi({ boleta = boletaRecibida, respuestaCambio } = {}) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (_ruta, opciones) => {
    if (opciones.method === "GET") {
      return respuestaDePrueba(200, boleta);
    }
    if (respuestaCambio) {
      return respuestaCambio;
    }
    if (opciones.method === "PATCH") {
      return respuestaDePrueba(200, { ...boleta, estado: JSON.parse(opciones.body).estado });
    }
    return respuestaDePrueba(204);
  });
}

// La lista de órdenes simulada muestra el aviso que le deja el detalle al eliminar
function ListaSimulada() {
  const { state } = useLocation();
  return <p>Lista de órdenes {state?.aviso}</p>;
}

function renderizar({ puedeGestionar = true, alCambiarStock = vi.fn() } = {}) {
  render(
    <MemoryRouter initialEntries={["/admin/ordenes/41"]}>
      <Routes>
        <Route
          path="/admin/ordenes/:id"
          element={<DetalleOrden rutaBase="/admin/ordenes" puedeGestionar={puedeGestionar} alCambiarStock={alCambiarStock} />}
        />
        <Route path="/admin/ordenes" element={<ListaSimulada />} />
      </Routes>
    </MemoryRouter>
  );
  return alCambiarStock;
}

async function elegirYConfirmar(nombreBoton, nombreConfirmar) {
  await userEvent.click(await screen.findByRole("button", { name: nombreBoton }));
  await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: nombreConfirmar }));
}

describe("DetalleOrden", () => {
  it("pide la orden de la URL y muestra cliente, productos y estado", async () => {
    const fetch = simularApi();
    renderizar();

    expect(screen.getByText("Cargando orden…")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Orden N° 41");
    expect(fetch.mock.calls[0][0]).toBe("/api/v1/boletas/41");
    expect(screen.getByText("Juan Pérez")).toBeInTheDocument();
    expect(screen.getByText("Como invitado")).toBeInTheDocument();
    expect(screen.getByText("Recibida")).toBeInTheDocument();
    expect(screen.getByText("Cemento Polpaico gris 25 kg")).toBeInTheDocument();
  });

  it("el vendedor solo ve la orden, sin botones de gestión", async () => {
    simularApi();
    renderizar({ puedeGestionar: false });

    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("el administrador puede avanzar, anular o eliminar una orden abierta", async () => {
    simularApi();
    renderizar();

    expect(await screen.findByRole("button", { name: "Pasar a En preparación" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Anular" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Eliminar" })).toBeInTheDocument();
  });

  it("una orden entregada ya no se puede avanzar ni anular, solo eliminar", async () => {
    simularApi({ boleta: { ...boletaRecibida, estado: "ENTREGADA" } });
    renderizar();

    expect(await screen.findByRole("button", { name: "Eliminar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Pasar a/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Anular" })).not.toBeInTheDocument();
  });

  it("avanzar pide confirmación y luego envía el estado siguiente", async () => {
    const fetch = simularApi();
    renderizar();

    await userEvent.click(await screen.findByRole("button", { name: "Pasar a En preparación" }));
    expect(screen.getByRole("dialog")).toHaveTextContent('La orden N° 41 pasará a "En preparación".');

    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cambiar estado" }));

    const [ruta, opciones] = fetch.mock.calls[1];
    expect(ruta).toBe("/api/v1/boletas/41/estado");
    expect(opciones.method).toBe("PATCH");
    expect(JSON.parse(opciones.body)).toEqual({ estado: "EN_PREPARACION" });
    expect(await screen.findByText('La orden quedó en estado "En preparación".')).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pasar a Lista para retiro" })).toBeInTheDocument();
  });

  it("cancelar en la confirmación no llama a la API", async () => {
    const fetch = simularApi();
    renderizar();

    await userEvent.click(await screen.findByRole("button", { name: "Anular" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar" }));

    expect(fetch).toHaveBeenCalledTimes(1); // solo el GET inicial
  });

  it("anular envía ANULADA y avisa que el stock cambió", async () => {
    const fetch = simularApi();
    const alCambiarStock = renderizar();

    await elegirYConfirmar("Anular", "Anular orden");

    expect(await screen.findByText('La orden quedó en estado "Anulada".')).toBeInTheDocument();
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ estado: "ANULADA" });
    expect(alCambiarStock).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Anular" })).not.toBeInTheDocument();
  });

  it("si el backend rechaza el cambio muestra su mensaje", async () => {
    simularApi({
      respuestaCambio: respuestaDePrueba(409, { mensaje: "No se puede cambiar de ENTREGADA a ANULADA" }),
    });
    renderizar();

    await elegirYConfirmar("Anular", "Anular orden");

    expect(await screen.findByRole("alert")).toHaveTextContent("No se puede cambiar de ENTREGADA a ANULADA");
  });

  it("eliminar borra la orden y vuelve a la lista con un aviso", async () => {
    const fetch = simularApi();
    const alCambiarStock = renderizar();

    await elegirYConfirmar("Eliminar", "Eliminar orden");

    expect(await screen.findByText("Lista de órdenes Se eliminó la orden N° 41.")).toBeInTheDocument();
    expect(fetch.mock.calls[1][1].method).toBe("DELETE");
    expect(alCambiarStock).toHaveBeenCalledTimes(1);
  });

  it("si la orden no existe lo dice y ofrece volver", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(404, { mensaje: "No existe la boleta 41" }));
    renderizar();

    expect(await screen.findByRole("alert")).toHaveTextContent("No existe la boleta 41");
    expect(screen.getByRole("link", { name: "Volver a órdenes" })).toHaveAttribute("href", "/admin/ordenes");
  });
});
