import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminCategorias from "./AdminCategorias";
import { respuestaDePrueba } from "../test/tokens";

afterEach(() => {
  vi.restoreAllMocks();
});

const categoriasDePrueba = [
  { id: 1, nombre: "Materiales de construcción", descripcion: "Cemento, áridos y fierro", cantidadProductos: 12 },
  { id: 9, nombre: "Temporada", descripcion: null, cantidadProductos: 0 },
];

// Simula ms-catalogo: GET responde la lista; POST, PUT y DELETE responden "respuestaCambio"
// (por defecto, éxito). Así se puede simular un 409 en la acción.
function simularApi({ respuestaCambio } = {}) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (_ruta, opciones) => {
    if (opciones.method === "GET") {
      return respuestaDePrueba(200, categoriasDePrueba);
    }
    if (respuestaCambio) {
      return respuestaCambio;
    }
    if (opciones.method === "DELETE") {
      return respuestaDePrueba(204);
    }
    return respuestaDePrueba(opciones.method === "POST" ? 201 : 200, { id: 10, ...JSON.parse(opciones.body) });
  });
}

// Las llamadas que no son el GET de la lista
function cambios(fetch) {
  return fetch.mock.calls.filter(([, opciones]) => opciones.method !== "GET");
}

async function renderizar(props = {}) {
  render(<AdminCategorias {...props} />);
  await screen.findByRole("table");
}

describe("AdminCategorias", () => {
  it("lista las categorías con su cantidad de productos", async () => {
    simularApi();
    await renderizar();

    const filas = screen.getAllByRole("row");
    expect(filas).toHaveLength(3); // encabezado + 2 categorías
    expect(within(filas[1]).getByRole("cell", { name: "Materiales de construcción" })).toBeInTheDocument();
    expect(within(filas[1]).getByRole("cell", { name: "12" })).toBeInTheDocument();
    expect(within(filas[2]).getByText("—")).toBeInTheDocument(); // sin descripción
  });

  it("crear sin nombre marca el error y no llama a la API", async () => {
    const fetch = simularApi();
    await renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Crear categoría" }));

    expect(screen.getByText("Ingresa el nombre de la categoría")).toBeInTheDocument();
    expect(cambios(fetch)).toHaveLength(0);
  });

  it("crear envía nombre y descripción y avisa", async () => {
    const fetch = simularApi();
    await renderizar();

    await userEvent.type(screen.getByLabelText("Nombre"), "Pinturas");
    await userEvent.type(screen.getByLabelText("Descripción (opcional)"), "Látex y esmaltes");
    await userEvent.click(screen.getByRole("button", { name: "Crear categoría" }));

    expect(await screen.findByText("Se creó la categoría Pinturas.")).toBeInTheDocument();
    const [ruta, opciones] = cambios(fetch)[0];
    expect(ruta).toBe("/api/v1/categorias");
    expect(opciones.method).toBe("POST");
    expect(JSON.parse(opciones.body)).toEqual({ nombre: "Pinturas", descripcion: "Látex y esmaltes" });
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
  });

  it("si el nombre ya existe muestra el 409 del backend", async () => {
    simularApi({ respuestaCambio: respuestaDePrueba(409, { mensaje: "Ya existe la categoría Temporada" }) });
    await renderizar();

    await userEvent.type(screen.getByLabelText("Nombre"), "Temporada");
    await userEvent.click(screen.getByRole("button", { name: "Crear categoría" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Ya existe la categoría Temporada");
  });

  it("Editar carga la categoría en el formulario y guardar hace PUT", async () => {
    const fetch = simularApi();
    const alCambiarCatalogo = vi.fn();
    await renderizar({ alCambiarCatalogo });

    await userEvent.click(screen.getByRole("button", { name: "Editar Materiales de construcción" }));
    expect(screen.getByRole("heading", { name: "Editar categoría: Materiales de construcción" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("Materiales de construcción");

    await userEvent.clear(screen.getByLabelText("Nombre"));
    await userEvent.type(screen.getByLabelText("Nombre"), "Construcción");
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Se actualizó la categoría Construcción.")).toBeInTheDocument();
    const [ruta, opciones] = cambios(fetch)[0];
    expect(ruta).toBe("/api/v1/categorias/1");
    expect(opciones.method).toBe("PUT");
    expect(alCambiarCatalogo).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("heading", { name: "Nueva categoría" })).toBeInTheDocument();
  });

  it("Cancelar edición vuelve al formulario de nueva categoría", async () => {
    simularApi();
    await renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Editar Temporada" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancelar edición" }));

    expect(screen.getByRole("heading", { name: "Nueva categoría" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
  });

  it("eliminar pide confirmación y luego hace DELETE", async () => {
    const fetch = simularApi();
    await renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Eliminar Temporada" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("¿Eliminar la categoría Temporada?");
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar categoría" }));

    expect(await screen.findByText("Se eliminó la categoría Temporada.")).toBeInTheDocument();
    const [ruta, opciones] = cambios(fetch)[0];
    expect(ruta).toBe("/api/v1/categorias/9");
    expect(opciones.method).toBe("DELETE");
  });

  it("si la categoría tiene productos muestra el 409 del backend", async () => {
    simularApi({
      respuestaCambio: respuestaDePrueba(409, {
        mensaje: "No se puede eliminar la categoría Materiales de construcción: tiene 12 productos",
      }),
    });
    await renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Eliminar Materiales de construcción" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar categoría" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("tiene 12 productos");
  });

  // Renderizado condicional: si ms-catalogo falla al listar, se muestra su mensaje en vez de la lista
  it("si la lista no carga muestra el error del backend", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaDePrueba(500, { mensaje: "Servicio de catálogo no disponible" })
    );
    render(<AdminCategorias />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Servicio de catálogo no disponible");
    expect(screen.queryByRole("cell")).not.toBeInTheDocument();
  });

  // Validación en tiempo real: el error aparece al salir del campo y desaparece apenas se corrige
  it("el error del nombre aparece al salir del campo y se quita al escribir", async () => {
    simularApi();
    await renderizar();

    await userEvent.click(screen.getByLabelText("Nombre"));
    await userEvent.tab();
    expect(screen.getByText("Ingresa el nombre de la categoría")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Nombre"), "P");
    expect(screen.queryByText("Ingresa el nombre de la categoría")).not.toBeInTheDocument();
  });

  it("Cancelar en la confirmación cierra el modal sin eliminar", async () => {
    const fetch = simularApi();
    await renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Eliminar Temporada" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(cambios(fetch)).toHaveLength(0);
  });

  it("eliminar la categoría que se está editando limpia el formulario", async () => {
    simularApi();
    await renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Editar Temporada" }));
    await userEvent.click(screen.getByRole("button", { name: "Eliminar Temporada" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar categoría" }));

    expect(await screen.findByText("Se eliminó la categoría Temporada.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Nueva categoría" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
  });
});
