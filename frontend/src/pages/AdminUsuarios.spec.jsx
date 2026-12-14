import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { respuestaDePrueba } from "../test/tokens";
import AdminUsuarios from "./AdminUsuarios";

afterEach(() => {
  vi.restoreAllMocks();
});

const usuariosIniciales = [
  { id: 1, rut: "11111111-1", nombre: "Alex", apellidos: "Muñoz Herrera", correo: "admin@ferreteria.cl", rol: "ADMINISTRADOR", activo: true },
  { id: 2, rut: "22222222-2", nombre: "Valentina", apellidos: "Soto Pizarro", correo: "vendedor@ferreteria.cl", rol: "VENDEDOR", activo: true },
  { id: 3, rut: "33333333-3", nombre: "Camila", apellidos: "Rojas Díaz", correo: "cliente@ferreteria.cl", rol: "CLIENTE", activo: true },
];

// Imita /api/v1/usuarios de ms-usuarios con una lista en memoria. Devuelve las peticiones recibidas.
function backendFalso() {
  let usuarios = usuariosIniciales.map((u) => ({ ...u }));
  let siguienteId = 10;
  const peticiones = [];

  vi.spyOn(globalThis, "fetch").mockImplementation(async (ruta, { method, body }) => {
    const cuerpo = body ? JSON.parse(body) : null;
    const id = Number(ruta.split("/").pop());
    peticiones.push({ metodo: method, ruta, cuerpo });

    if (method === "GET") {
      return respuestaDePrueba(200, usuarios);
    }
    if (method === "POST") {
      if (usuarios.some((u) => u.correo === cuerpo.correo)) {
        return respuestaDePrueba(409, { mensaje: "Ya existe una cuenta con ese correo" });
      }
      const nuevo = { ...cuerpo, id: siguienteId++ };
      delete nuevo.password;
      usuarios.push(nuevo);
      return respuestaDePrueba(201, nuevo);
    }
    if (method === "PUT") {
      usuarios = usuarios.map((u) => (u.id === id ? { ...u, rol: cuerpo.rol } : u));
      return respuestaDePrueba(200, usuarios.find((u) => u.id === id));
    }
    usuarios = usuarios.filter((u) => u.id !== id);    // DELETE
    return respuestaDePrueba(204);
  });

  return peticiones;
}

function renderizarAdmin() {
  // La sesión es la del administrador (id 1)
  render(<AdminUsuarios usuarioActual={{ id: 1, nombre: "Alex Muñoz Herrera", rol: "ADMINISTRADOR" }} />);
}

// Llena el formulario de nueva cuenta con datos que pasan la validación del front
async function llenarNuevaCuenta({ nombre = "Pedro", correo = "pedro@ferreteria.cl" } = {}) {
  await userEvent.type(screen.getByLabelText("RUT"), "12345678-5");
  await userEvent.type(screen.getByLabelText("Nombre"), nombre);
  await userEvent.type(screen.getByLabelText("Apellidos"), "Pérez");
  await userEvent.type(screen.getByLabelText("Correo"), correo);
  await userEvent.type(screen.getByLabelText("Contraseña"), "Clave2026x");
}

describe("AdminUsuarios", () => {
  it("muestra los usuarios que entrega el backend", async () => {
    backendFalso();
    renderizarAdmin();

    expect(screen.getByText("Cargando usuarios…")).toBeInTheDocument();
    expect(await screen.findByRole("row", { name: /Valentina Soto Pizarro/ })).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(4);     // encabezado + 3 usuarios
  });

  it("si el backend rechaza la petición, muestra su mensaje", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(403, { mensaje: "No tienes permiso para esta acción" }));
    renderizarAdmin();

    expect(await screen.findByRole("alert")).toHaveTextContent("No tienes permiso para esta acción");
  });

  it("crea un usuario con el rol elegido, limpia el formulario y recarga la lista", async () => {
    const peticiones = backendFalso();
    renderizarAdmin();
    await screen.findByRole("row", { name: /Camila/ });

    await llenarNuevaCuenta();
    await userEvent.selectOptions(screen.getByLabelText("Rol"), "VENDEDOR");
    await userEvent.click(screen.getByRole("button", { name: "Crear" }));

    expect(await screen.findByRole("row", { name: /Pedro Pérez/ })).toBeInTheDocument();
    const post = peticiones.find((p) => p.metodo === "POST");
    expect(post.cuerpo).toEqual(expect.objectContaining({ rut: "12345678-5", correo: "pedro@ferreteria.cl", rol: "VENDEDOR", activo: true }));
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
    expect(screen.getByText("Se creó la cuenta de Pedro.")).toBeInTheDocument();
  });

  it("un correo repetido muestra el error del backend y conserva lo escrito", async () => {
    backendFalso();
    renderizarAdmin();
    await screen.findByRole("row", { name: /Camila/ });

    // El formato es correcto, pero que el correo ya exista solo lo sabe el backend
    await llenarNuevaCuenta({ nombre: "Otra", correo: "vendedor@ferreteria.cl" });
    await userEvent.click(screen.getByRole("button", { name: "Crear" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Ya existe una cuenta con ese correo");
    expect(screen.getByLabelText("Nombre")).toHaveValue("Otra");
  });

  it("los errores de validación del backend aparecen bajo cada campo", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(respuestaDePrueba(200, usuariosIniciales))
      .mockResolvedValueOnce(respuestaDePrueba(400, { mensaje: "Hay datos inválidos en la solicitud", detalles: { rut: "RUT inválido" } }));
    renderizarAdmin();
    await screen.findByRole("row", { name: /Camila/ });

    await llenarNuevaCuenta();
    await userEvent.click(screen.getByRole("button", { name: "Crear" }));

    expect(await screen.findByText("RUT inválido")).toBeInTheDocument();
    expect(screen.getByLabelText("RUT")).toHaveClass("is-invalid");
  });

  it("crear con el formulario vacío marca los obligatorios y no llama a la API", async () => {
    const peticiones = backendFalso();
    renderizarAdmin();
    await screen.findByRole("row", { name: /Camila/ });

    await userEvent.click(screen.getByRole("button", { name: "Crear" }));

    expect(screen.getByText("Ingresa el RUT")).toBeInTheDocument();
    expect(screen.getByText("Ingresa una contraseña")).toBeInTheDocument();
    expect(screen.getByLabelText("Correo")).toHaveClass("is-invalid");
    expect(peticiones.some((p) => p.metodo === "POST")).toBe(false);
  });

  it("valida en tiempo real: el error aparece al salir del campo y se quita al corregirlo", async () => {
    backendFalso();
    renderizarAdmin();
    await screen.findByRole("row", { name: /Camila/ });
    const contrasena = screen.getByLabelText("Contraseña");

    await userEvent.type(contrasena, "Clave");
    expect(contrasena).not.toHaveClass("is-invalid");     // mientras se escribe por primera vez, sin error

    await userEvent.tab();
    expect(screen.getByText(/entre 8 y 64 caracteres/)).toBeInTheDocument();

    await userEvent.type(contrasena, "2026x");
    expect(screen.queryByText(/entre 8 y 64 caracteres/)).not.toBeInTheDocument();
  });

  it("después de crear una cuenta el formulario queda sin errores marcados", async () => {
    backendFalso();
    renderizarAdmin();
    await screen.findByRole("row", { name: /Camila/ });

    await llenarNuevaCuenta();
    await userEvent.click(screen.getByRole("button", { name: "Crear" }));
    await screen.findByText("Se creó la cuenta de Pedro.");

    // Escribir en el formulario limpio no marca error hasta salir del campo
    await userEvent.type(screen.getByLabelText("Correo"), "a");
    expect(screen.getByLabelText("Correo")).not.toHaveClass("is-invalid");
  });

  it("cambiar el rol manda el usuario completo con la contraseña vacía", async () => {
    const peticiones = backendFalso();
    renderizarAdmin();

    await userEvent.selectOptions(await screen.findByLabelText("Rol de Camila"), "VENDEDOR");

    expect(await screen.findByText("Camila ahora es VENDEDOR.")).toBeInTheDocument();
    const put = peticiones.find((p) => p.metodo === "PUT");
    expect(put.ruta).toBe("/api/v1/usuarios/3");
    expect(put.cuerpo).toEqual(expect.objectContaining({ rut: "33333333-3", nombre: "Camila", rol: "VENDEDOR", password: "" }));
    expect(screen.getByLabelText("Rol de Camila")).toHaveValue("VENDEDOR");
  });

  it("eliminar pide confirmación en un modal y quita la fila", async () => {
    const peticiones = backendFalso();
    renderizarAdmin();

    const fila = await screen.findByRole("row", { name: /Valentina/ });
    await userEvent.click(within(fila).getByRole("button", { name: "Eliminar" }));

    // Abrir el modal todavía no llama a la API
    expect(screen.getByRole("dialog")).toHaveTextContent("¿Eliminar la cuenta de Valentina Soto Pizarro?");
    expect(peticiones.some((p) => p.metodo === "DELETE")).toBe(false);

    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar cuenta" }));

    expect(await screen.findByText("Se eliminó la cuenta de Valentina.")).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /Valentina/ })).not.toBeInTheDocument();
    expect(peticiones.find((p) => p.metodo === "DELETE").ruta).toBe("/api/v1/usuarios/2");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("Cancelar en el modal lo cierra sin eliminar", async () => {
    const peticiones = backendFalso();
    renderizarAdmin();

    const fila = await screen.findByRole("row", { name: /Valentina/ });
    await userEvent.click(within(fila).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(peticiones.some((p) => p.metodo === "DELETE")).toBe(false);
    expect(screen.getByRole("row", { name: /Valentina/ })).toBeInTheDocument();
  });

  it("si el backend no deja eliminar, muestra su mensaje y cierra el modal", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(respuestaDePrueba(200, usuariosIniciales))
      .mockResolvedValueOnce(respuestaDePrueba(409, { mensaje: "No se puede eliminar al último administrador" }));
    renderizarAdmin();

    const fila = await screen.findByRole("row", { name: /Valentina/ });
    await userEvent.click(within(fila).getByRole("button", { name: "Eliminar" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar cuenta" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("No se puede eliminar al último administrador");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("no deja cambiar ni eliminar la propia cuenta", async () => {
    backendFalso();
    renderizarAdmin();

    const fila = await screen.findByRole("row", { name: /Alex Muñoz Herrera/ });
    expect(within(fila).getByRole("combobox")).toBeDisabled();
    expect(within(fila).getByRole("button", { name: "Eliminar" })).toBeDisabled();
  });
});
