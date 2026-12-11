import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PanelAdministrador from "./PanelAdministrador";
import { productosDePrueba } from "../test/catalogo";
import { respuestaDePrueba } from "../test/tokens";

afterEach(() => {
  vi.restoreAllMocks();
});

const boletasDePrueba = [
  { id: 3, estado: "RECIBIDA", total: 21970 },
  { id: 2, estado: "ENTREGADA", total: 5990 },
  { id: 1, estado: "ANULADA", total: 9990 },
];

// Dos productos del catálogo de prueba quedan en stock crítico
const productosConCriticos = productosDePrueba.map((producto) => {
  if (producto.codigo === "MC001") return { ...producto, stock: 3, stock_bajo: true };
  if (producto.codigo === "PT001") return { ...producto, stock: 1, stock_bajo: true };
  return producto;
});

function renderizar({ productos = productosDePrueba, respuesta = respuestaDePrueba(200, boletasDePrueba) } = {}) {
  const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(respuesta);
  render(
    <MemoryRouter>
      <PanelAdministrador productos={productos} />
    </MemoryRouter>
  );
  return fetch;
}

function indicador(titulo) {
  return screen.getByRole("heading", { name: titulo }).closest("article");
}

describe("PanelAdministrador (dashboard)", () => {
  it("ofrece los accesos a usuarios, productos, categorías y órdenes", () => {
    renderizar();

    const accesos = within(screen.getByRole("navigation", { name: "Secciones de administración" }));
    expect(accesos.getByRole("link", { name: /Usuarios/ })).toHaveAttribute("href", "/admin/usuarios");
    expect(accesos.getByRole("link", { name: /Productos/ })).toHaveAttribute("href", "/admin/productos");
    expect(accesos.getByRole("link", { name: /Categorías/ })).toHaveAttribute("href", "/admin/categorias");
    expect(accesos.getByRole("link", { name: /Órdenes/ })).toHaveAttribute("href", "/admin/ordenes");
  });

  it("cuenta los productos que recibe por props y pide las órdenes a ms-ventas", async () => {
    const fetch = renderizar();

    expect(indicador("Productos en catálogo")).toHaveTextContent("85");
    expect(await screen.findByText("$27.960")).toBeInTheDocument();
    expect(fetch.mock.calls[0][0]).toBe("/api/v1/boletas");
  });

  it("muestra el total de órdenes y el total vendido sin las anuladas", async () => {
    renderizar();

    expect(await screen.findByText("$27.960")).toBeInTheDocument(); // 21.970 + 5.990, sin la anulada de 9.990
    expect(indicador("Órdenes")).toHaveTextContent("3");
  });

  it("muestra cuántas órdenes hay en cada estado", async () => {
    renderizar();

    const tabla = within(await screen.findByRole("table"));
    expect(tabla.getByRole("row", { name: /Recibida/ })).toHaveTextContent("1");
    expect(tabla.getByRole("row", { name: /En preparación/ })).toHaveTextContent("0");
    expect(tabla.getAllByRole("row")).toHaveLength(6); // encabezado + 5 estados
  });

  it("sin productos críticos lo dice", async () => {
    renderizar();

    expect(screen.getByText("Todos los productos están sobre su stock mínimo.")).toBeInTheDocument();
    expect(indicador("Stock crítico")).toHaveTextContent("0");
    await screen.findByRole("table");
  });

  it("lista los productos críticos, del más urgente al menos urgente", async () => {
    renderizar({ productos: productosConCriticos });

    expect(indicador("Stock crítico")).toHaveTextContent("2");
    const seccion = within(screen.getByRole("region", { name: "Productos con stock crítico" }));
    const filas = seccion.getAllByRole("row");
    expect(filas).toHaveLength(3); // encabezado + 2 productos
    expect(filas[1]).toHaveTextContent("Pintura látex interior 1 galón blanco");
    expect(filas[2]).toHaveTextContent("Cemento Polpaico gris 25 kg");
    await screen.findAllByRole("table");
  });

  it("si ms-ventas falla avisa, pero el resto del panel sigue funcionando", async () => {
    renderizar({ respuesta: respuestaDePrueba(500, { mensaje: "Error interno del servidor" }) });

    expect(await screen.findByRole("alert")).toHaveTextContent("Error interno del servidor");
    expect(indicador("Productos en catálogo")).toHaveTextContent("85");
    expect(indicador("Total vendido")).toHaveTextContent("…");
  });
});
