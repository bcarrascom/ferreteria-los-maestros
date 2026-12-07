import { render, screen } from "@testing-library/react";
import InsigniaEstado from "./InsigniaEstado";

describe("InsigniaEstado", () => {
  it("muestra la etiqueta y el color que corresponden al estado recibido por props", () => {
    render(<InsigniaEstado estado="ENTREGADA" />);

    const insignia = screen.getByText("Entregada");
    expect(insignia).toHaveClass("bg-success");
    expect(insignia).not.toHaveClass("text-dark");
  });

  it("en colores claros usa texto oscuro para mantener el contraste", () => {
    render(<InsigniaEstado estado="EN_PREPARACION" />);

    expect(screen.getByText("En preparación")).toHaveClass("bg-warning", "text-dark");
  });
});
