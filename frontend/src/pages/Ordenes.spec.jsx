import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Ordenes from "./Ordenes";
import { respuestaDePrueba } from "../test/tokens";

afterEach(() => {
  vi.restoreAllMocks();
});

const boletaRecibida = {
  id: 42, fecha: "2026-12-07T11:00:00", usuarioId: null, nombreCliente: "Juan Pérez",
  correoCliente: "juan@correo.cl", rutCliente: null, estado: "RECIBIDA", total: 21970, items: [],
};
const boletaEnPreparacion = {
  id: 41, fecha: "2026-12-06T10:15:30", usuarioId: 3, nombreCliente: "Camila Rojas Díaz",
  correoCliente: "cliente@ferreteria.cl", rutCliente: null, estado: "EN_PREPARACION", total: 5990, items: [],
};

// Simula ms-ventas: sin filtro devuelve las dos boletas; con ?estado= solo las de ese estado
function simularApi() {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    const todas = [boletaRecibida, boletaEnPreparacion];
    const estado = new URL(url, "http://localhost").searchParams.get("estado");
    return respuestaDePrueba(200, estado ? todas.filter((b) => b.estado === estado) : todas);
  });
}

function renderizar(state = null) {
  render(
    <MemoryRouter initialEntries={[{ pathname: "/admin/ordenes", state }]}>
      <Ordenes rutaBase="/admin/ordenes" />
    </MemoryRouter>
  );
}

describe("Ordenes", () => {
  it("muestra el aviso de carga y luego una fila por orden", async () => {
    const fetch = simularApi();
    renderizar();

    expect(screen.getByText("Cargando órdenes…")).toBeInTheDocument();
    const filas = await screen.findAllByRole("row");
    expect(filas).toHaveLength(3); // encabezado + 2 órdenes
    expect(fetch.mock.calls[0][0]).toBe("/api/v1/boletas");
  });

  it("cada fila muestra número, cliente, total y estado", async () => {
    simularApi();
    renderizar();

    const fila = (await screen.findAllByRole("row"))[1];
    expect(within(fila).getByText("42")).toBeInTheDocument();
    expect(within(fila).getByText("Juan Pérez")).toBeInTheDocument();
    expect(within(fila).getByText("$21.970")).toBeInTheDocument();
    expect(within(fila).getByText("Recibida")).toBeInTheDocument();
  });

  it("cada orden enlaza a su detalle usando la ruta base que recibe por props", async () => {
    simularApi();
    renderizar();

    const fila = (await screen.findAllByRole("row"))[1];
    expect(within(fila).getByRole("link", { name: "Ver detalle de la orden 42" }))
      .toHaveAttribute("href", "/admin/ordenes/42");
  });

  it("muestra el aviso que deja el detalle al eliminar una orden", async () => {
    simularApi();
    renderizar({ aviso: "Se eliminó la orden N° 40." });

    expect(screen.getByText("Se eliminó la orden N° 40.")).toBeInTheDocument();
    await screen.findAllByRole("row");
  });

  it("al elegir un estado pide al backend solo esas órdenes", async () => {
    const fetch = simularApi();
    renderizar();
    await screen.findAllByRole("row");

    await userEvent.selectOptions(screen.getByLabelText("Filtrar por estado"), "EN_PREPARACION");

    expect(await screen.findByText("Camila Rojas Díaz")).toBeInTheDocument();
    expect(screen.queryByText("Juan Pérez")).not.toBeInTheDocument();
    expect(fetch).toHaveBeenLastCalledWith("/api/v1/boletas?estado=EN_PREPARACION", expect.anything());
  });

  it("si un estado no tiene órdenes lo dice", async () => {
    simularApi();
    renderizar();
    await screen.findAllByRole("row");

    await userEvent.selectOptions(screen.getByLabelText("Filtrar por estado"), "ENTREGADA");

    expect(await screen.findByText('No hay órdenes en estado "Entregada".')).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("sin compras muestra que todavía no hay órdenes", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(200, []));
    renderizar();

    expect(await screen.findByText("Todavía no hay órdenes.")).toBeInTheDocument();
  });

  it("si la API falla muestra el mensaje del backend", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaDePrueba(403, { mensaje: "No tienes permiso para esta acción" })
    );
    renderizar();

    expect(await screen.findByRole("alert")).toHaveTextContent("No tienes permiso para esta acción");
  });
});
