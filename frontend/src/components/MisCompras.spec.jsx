import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MisCompras from "./MisCompras";
import { respuestaDePrueba } from "../test/tokens";

afterEach(() => {
  vi.restoreAllMocks();
});

const compras = [
  {
    id: 43, fecha: "2026-12-10T16:30:00", usuarioId: 3, nombreCliente: "Camila Rojas Díaz",
    correoCliente: "cliente@ferreteria.cl", rutCliente: null, estado: "LISTA_PARA_RETIRO", total: 21970,
    items: [
      { codigo: "MC001", nombre: "Cemento Polpaico gris 25 kg", precioUnitario: 5990, cantidad: 2, subtotal: 11980 },
      { codigo: "PT001", nombre: "Pintura látex interior 1 galón blanco", precioUnitario: 9990, cantidad: 1, subtotal: 9990 },
    ],
  },
  {
    id: 40, fecha: "2026-12-05T09:00:00", usuarioId: 3, nombreCliente: "Camila Rojas Díaz",
    correoCliente: "cliente@ferreteria.cl", rutCliente: null, estado: "ENTREGADA", total: 5990,
    items: [{ codigo: "MC001", nombre: "Cemento Polpaico gris 25 kg", precioUnitario: 5990, cantidad: 1, subtotal: 5990 }],
  },
];

function renderizar() {
  render(
    <MemoryRouter>
      <MisCompras />
    </MemoryRouter>
  );
}

describe("MisCompras", () => {
  it("pide las compras del cliente y muestra una fila por compra", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(200, compras));
    renderizar();

    expect(screen.getByText("Cargando tus compras…")).toBeInTheDocument();
    const filas = await screen.findAllByRole("row");
    expect(filas).toHaveLength(3); // encabezado + 2 compras
    expect(fetch.mock.calls[0][0]).toBe("/api/v1/boletas/mias");
  });

  it("cada compra muestra sus productos, total y estado", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(200, compras));
    renderizar();

    const fila = (await screen.findAllByRole("row"))[1];
    expect(within(fila).getByText("Cemento Polpaico gris 25 kg × 2")).toBeInTheDocument();
    expect(within(fila).getByText("Pintura látex interior 1 galón blanco × 1")).toBeInTheDocument();
    expect(within(fila).getByText("$21.970")).toBeInTheDocument();
    expect(within(fila).getByText("Lista para retiro")).toBeInTheDocument();
  });

  it("sin compras invita a explorar el catálogo", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(200, []));
    renderizar();

    expect(await screen.findByText(/Todavía no tienes compras con tu cuenta/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explora el catálogo" })).toHaveAttribute("href", "/catalogo");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("si la API falla muestra el mensaje del backend", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaDePrueba(403, { mensaje: "No tienes permiso para esta acción" })
    );
    renderizar();

    expect(await screen.findByText("No tienes permiso para esta acción")).toBeInTheDocument();
  });
});
