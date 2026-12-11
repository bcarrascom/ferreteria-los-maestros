import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ModalConfirmacion from "./ModalConfirmacion";

function renderizar(props = {}) {
  const alConfirmar = vi.fn();
  const alCancelar = vi.fn();
  render(
    <ModalConfirmacion
      mostrar
      titulo="Eliminar categoría"
      texto="La categoría Pinturas se borrará."
      textoBoton="Eliminar"
      alConfirmar={alConfirmar}
      alCancelar={alCancelar}
      {...props}
    />
  );
  return { alConfirmar, alCancelar };
}

describe("ModalConfirmacion", () => {
  it("muestra el título y el texto que recibe por props", () => {
    renderizar();

    const dialogo = screen.getByRole("dialog");
    expect(within(dialogo).getByText("Eliminar categoría")).toBeInTheDocument();
    expect(dialogo).toHaveTextContent("La categoría Pinturas se borrará.");
  });

  it("cerrado no muestra nada", () => {
    renderizar({ mostrar: false });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("confirmar y cancelar llaman a su función", async () => {
    const { alConfirmar, alCancelar } = renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(alConfirmar).toHaveBeenCalledTimes(1);
    expect(alCancelar).toHaveBeenCalledTimes(1);
  });

  it("mientras procesa, los botones quedan deshabilitados", () => {
    renderizar({ procesando: true });

    expect(screen.getByRole("button", { name: "Procesando…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
  });
});
