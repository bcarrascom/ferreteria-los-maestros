import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CampoFormulario from "./CampoFormulario";

function renderizarCampo(props = {}) {
  render(
    <CampoFormulario
      nombre="correo"
      etiqueta="Correo"
      tipo="email"
      autoComplete="email"
      datos={{ correo: "" }}
      errores={{}}
      alCambiar={vi.fn()}
      idFormulario="prueba"
      {...props}
    />
  );
  return screen.getByLabelText("Correo");
}

describe("CampoFormulario", () => {
  it("asocia la etiqueta al campo y pasa autoComplete", () => {
    const campo = renderizarCampo();

    expect(campo).toHaveAttribute("id", "correo-prueba");
    expect(campo).toHaveAttribute("autocomplete", "email");
    expect(campo).toHaveAttribute("aria-invalid", "false");
  });

  it("con error, marca el campo como inválido y lo describe con el mensaje", () => {
    const campo = renderizarCampo({ errores: { correo: "Formato de correo inválido" } });

    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect(campo).toHaveAccessibleDescription("Formato de correo inválido");
  });

  it("muestra la ayuda y la usa como descripción", () => {
    const campo = renderizarCampo({ ayuda: "Te enviaremos la boleta a este correo" });

    expect(campo).toHaveAccessibleDescription("Te enviaremos la boleta a este correo");
  });

  it("sin filas dibuja un input", () => {
    expect(renderizarCampo().tagName).toBe("INPUT");
  });

  it("con filas dibuja un textarea", () => {
    const campo = renderizarCampo({ filas: 5 });

    expect(campo.tagName).toBe("TEXTAREA");
    expect(campo).toHaveAttribute("rows", "5");
    expect(campo).not.toHaveAttribute("type");
  });

  it("al escribir llama a alCambiar y al salir del campo llama a alSalir", async () => {
    const alCambiar = vi.fn();
    const alSalir = vi.fn();
    const campo = renderizarCampo({ alCambiar, alSalir, maxLength: 120 });

    await userEvent.type(campo, "a");
    await userEvent.tab();

    expect(campo).toHaveAttribute("maxlength", "120");
    expect(alCambiar).toHaveBeenCalled();
    expect(alSalir).toHaveBeenCalledTimes(1);
  });

  it("si el foco pasa al botón de enviar no llama a alSalir (el envío valida todo)", async () => {
    const alSalir = vi.fn();
    render(
      <form>
        <CampoFormulario
          nombre="correo" etiqueta="Correo" datos={{ correo: "" }} errores={{}}
          alCambiar={vi.fn()} alSalir={alSalir} idFormulario="prueba"
        />
        <button type="button">Otro botón</button>
        <button type="submit">Enviar</button>
      </form>
    );
    const campo = screen.getByLabelText("Correo");

    // Hacia el botón de enviar: no valida
    await userEvent.click(campo);
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(alSalir).not.toHaveBeenCalled();

    // Hacia otro botón: sí valida
    await userEvent.click(campo);
    await userEvent.click(screen.getByRole("button", { name: "Otro botón" }));
    expect(alSalir).toHaveBeenCalledTimes(1);
  });

  it("sin alSalir, salir del campo no falla", async () => {
    const campo = renderizarCampo();

    await userEvent.click(campo);
    await userEvent.tab();

    expect(campo).not.toHaveFocus();
  });
});
