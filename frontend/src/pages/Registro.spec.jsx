import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { accessDePrueba, refreshDePrueba, respuestaDePrueba } from "../test/tokens";
import Registro from "./Registro";

afterEach(() => {
  vi.restoreAllMocks();
});

function renderizarRegistro(alRegistrar) {
  render(
    <MemoryRouter>
      <Registro alRegistrar={alRegistrar} />
    </MemoryRouter>
  );
}

async function llenar({ rut = "12.345.678-5", correo = "maria@correo.cl", password = "Clave2026x", confirmacion = password } = {}) {
  await userEvent.type(screen.getByLabelText("RUT"), rut);
  await userEvent.type(screen.getByLabelText("Correo"), correo);
  await userEvent.type(screen.getByLabelText("Nombre"), "María");
  await userEvent.type(screen.getByLabelText("Apellidos"), "Soto Díaz");
  await userEvent.type(screen.getByLabelText("Contraseña"), password);
  await userEvent.type(screen.getByLabelText("Confirmar contraseña"), confirmacion);
  await userEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
}

const respuestaRegistro = { accessToken: accessDePrueba({ nombre: "María Soto Díaz" }), refreshToken: refreshDePrueba() };

describe("Registro", () => {
  it("con datos válidos envía la cuenta sin la confirmación y avisa a App", async () => {
    const fetchFalso = vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(201, respuestaRegistro));
    const alRegistrar = vi.fn();
    renderizarRegistro(alRegistrar);

    await llenar();

    const [ruta, opciones] = fetchFalso.mock.calls[0];
    const cuerpo = JSON.parse(opciones.body);
    expect(ruta).toBe("/api/v1/auth/registro");
    expect(cuerpo).toEqual(expect.objectContaining({ rut: "12.345.678-5", nombre: "María", correo: "maria@correo.cl" }));
    expect(cuerpo).not.toHaveProperty("confirmacion");
    expect(alRegistrar).toHaveBeenCalledTimes(1);
  });

  it("un RUT inválido se marca antes de enviar", async () => {
    const fetchFalso = vi.spyOn(globalThis, "fetch");
    renderizarRegistro(vi.fn());

    await llenar({ rut: "12345678" });

    expect(screen.getByText(/RUT inválido/)).toBeInTheDocument();
    expect(screen.getByLabelText("RUT")).toHaveClass("is-invalid");
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("las contraseñas deben coincidir", async () => {
    const fetchFalso = vi.spyOn(globalThis, "fetch");
    renderizarRegistro(vi.fn());

    await llenar({ confirmacion: "Otra2026x" });

    expect(screen.getByText("Las contraseñas no coinciden")).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("muestra bajo cada campo los errores que devuelve el backend", async () => {
    // El front deja pasar los datos, pero el backend tiene la última palabra
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaDePrueba(400, {
        mensaje: "Hay datos inválidos en la solicitud",
        detalles: { correo: "Formato de correo inválido" },
      })
    );
    const alRegistrar = vi.fn();
    renderizarRegistro(alRegistrar);

    await llenar();

    expect(screen.getByRole("alert")).toHaveTextContent("Hay datos inválidos en la solicitud");
    expect(screen.getByText("Formato de correo inválido")).toBeInTheDocument();
    expect(screen.getByLabelText("Correo")).toHaveClass("is-invalid");
    expect(alRegistrar).not.toHaveBeenCalled();
  });

  it("enviar el formulario vacío marca los obligatorios y no llama al backend", async () => {
    const fetchFalso = vi.spyOn(globalThis, "fetch");
    renderizarRegistro(vi.fn());

    await userEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(screen.getByText("Ingresa tu RUT")).toBeInTheDocument();
    expect(screen.getByText("Ingresa tu nombre")).toBeInTheDocument();
    expect(screen.getByText("Ingresa tus apellidos")).toBeInTheDocument();
    expect(screen.getByText("Ingresa tu correo")).toBeInTheDocument();
    expect(screen.getByText("Ingresa una contraseña")).toBeInTheDocument();
    expect(screen.getByText("Repite la contraseña")).toBeInTheDocument();
    // Los datos de despacho son opcionales: no se marcan
    expect(screen.getByLabelText("Teléfono")).not.toHaveClass("is-invalid");
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("un correo ya registrado muestra el mensaje del backend", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(409, { mensaje: "Ya existe una cuenta con ese correo" }));
    renderizarRegistro(vi.fn());

    await llenar({ correo: "cliente@ferreteria.cl" });

    expect(screen.getByRole("alert")).toHaveTextContent("Ya existe una cuenta con ese correo");
  });
});

describe("Registro: validación en tiempo real", () => {
  it("no marca errores mientras se escribe por primera vez en un campo", async () => {
    renderizarRegistro(vi.fn());

    await userEvent.type(screen.getByLabelText("Correo"), "maria@");

    expect(screen.getByLabelText("Correo")).not.toHaveClass("is-invalid");
  });

  it("el error aparece al salir del campo y se quita apenas se corrige", async () => {
    renderizarRegistro(vi.fn());
    const correo = screen.getByLabelText("Correo");

    await userEvent.type(correo, "maria@correo");
    await userEvent.tab();

    expect(screen.getByText(/Formato de correo inválido/)).toBeInTheDocument();
    expect(correo).toHaveAttribute("aria-invalid", "true");

    await userEvent.type(correo, ".cl");

    expect(screen.queryByText(/Formato de correo inválido/)).not.toBeInTheDocument();
    expect(correo).toHaveAttribute("aria-invalid", "false");
  });

  it("avisa al salir de la contraseña si no cumple la regla", async () => {
    renderizarRegistro(vi.fn());

    await userEvent.type(screen.getByLabelText("Contraseña"), "solotexto");
    await userEvent.tab();

    expect(screen.getByText("Debe tener entre 8 y 64 caracteres, con al menos una letra y un número")).toBeInTheDocument();
  });

  it("si cambia la contraseña, la confirmación se vuelve a comparar", async () => {
    renderizarRegistro(vi.fn());

    await userEvent.type(screen.getByLabelText("Contraseña"), "Clave2026");
    await userEvent.type(screen.getByLabelText("Confirmar contraseña"), "Clave2026x");
    await userEvent.tab();
    expect(screen.getByText("Las contraseñas no coinciden")).toBeInTheDocument();

    // Se corrige la contraseña, no la confirmación: el error igual desaparece
    await userEvent.type(screen.getByLabelText("Contraseña"), "x");

    expect(screen.queryByText("Las contraseñas no coinciden")).not.toBeInTheDocument();
  });

  it("los campos tienen el largo máximo que acepta el backend", () => {
    renderizarRegistro(vi.fn());

    expect(screen.getByLabelText("Nombre")).toHaveAttribute("maxLength", "60");
    expect(screen.getByLabelText("Dirección")).toHaveAttribute("maxLength", "150");
    // El RUT no tiene largo máximo propio: lo controla su formato
    expect(screen.getByLabelText("RUT")).not.toHaveAttribute("maxLength");
  });
});
