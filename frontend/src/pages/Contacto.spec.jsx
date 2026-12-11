import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Contacto from "./Contacto";

function campos() {
  return {
    nombre: screen.getByLabelText("Nombre"),
    correo: screen.getByLabelText("Correo"),
    comentario: screen.getByLabelText("Comentario"),
  };
}

async function llenar({ nombre = "Juan Pérez", correo = "juan@correo.cl", comentario = "¿Tienen cemento blanco?" } = {}) {
  const { nombre: campoNombre, correo: campoCorreo, comentario: campoComentario } = campos();
  if (nombre) await userEvent.type(campoNombre, nombre);
  if (correo) await userEvent.type(campoCorreo, correo);
  if (comentario) await userEvent.type(campoComentario, comentario);
}

describe("Contacto", () => {
  it("tiene los tres campos con etiqueta, autocompletado y límite de caracteres", () => {
    render(<Contacto />);
    const { nombre, correo, comentario } = campos();

    expect(nombre).toHaveAttribute("autocomplete", "name");
    expect(nombre).toHaveAttribute("maxlength", "100");
    expect(correo).toHaveAttribute("autocomplete", "email");
    expect(comentario.tagName).toBe("TEXTAREA");
    expect(comentario).toHaveAttribute("maxlength", "500");
  });

  it("no muestra errores antes de que el usuario salga del campo", async () => {
    render(<Contacto />);

    await userEvent.type(campos().correo, "juan@");

    expect(campos().correo).toHaveAttribute("aria-invalid", "false");
  });

  it("al salir de un campo inválido muestra el error junto al campo", async () => {
    render(<Contacto />);

    await userEvent.type(campos().correo, "juan@correo");
    await userEvent.tab();

    expect(campos().correo).toHaveAttribute("aria-invalid", "true");
    expect(campos().correo).toHaveAccessibleDescription(/Formato de correo inválido/);
  });

  it("después de salir, el error se corrige en tiempo real al seguir escribiendo", async () => {
    render(<Contacto />);

    await userEvent.type(campos().correo, "juan@correo");
    await userEvent.tab();
    await userEvent.type(campos().correo, ".cl");

    expect(campos().correo).toHaveAttribute("aria-invalid", "false");
  });

  it("el contador de caracteres del comentario cambia al escribir", async () => {
    render(<Contacto />);
    expect(screen.getByText("0 / 500 caracteres")).toBeInTheDocument();

    await userEvent.type(campos().comentario, "Hola");

    expect(screen.getByText("4 / 500 caracteres")).toBeInTheDocument();
  });

  it("enviar vacío marca los tres campos obligatorios", async () => {
    render(<Contacto />);

    await userEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(screen.getByText("Ingresa tu nombre")).toBeInTheDocument();
    expect(screen.getByText("Ingresa tu correo")).toBeInTheDocument();
    expect(screen.getByText("Escribe tu consulta")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("con datos correctos confirma el envío y deja el formulario limpio", async () => {
    render(<Contacto />);

    await llenar();
    await userEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(screen.getByRole("status")).toHaveTextContent("¡Gracias, Juan Pérez! Recibimos tu mensaje y te responderemos a juan@correo.cl.");
    expect(campos().nombre).toHaveValue("");
    expect(campos().comentario).toHaveValue("");
    expect(screen.getByText("0 / 500 caracteres")).toBeInTheDocument();
  });

  it("muestra la dirección y el horario de la tienda", () => {
    render(<Contacto />);

    expect(screen.getByRole("complementary")).toHaveTextContent("Rengifo 320, La Serena");
    expect(screen.getByRole("complementary")).toHaveTextContent("Lunes a viernes de 8:30 a 19:00");
  });
});
