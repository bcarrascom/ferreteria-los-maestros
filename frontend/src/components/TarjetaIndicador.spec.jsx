import { render, screen } from "@testing-library/react";
import TarjetaIndicador from "./TarjetaIndicador";

describe("TarjetaIndicador", () => {
  it("muestra el título, el valor y el detalle que recibe por props", () => {
    render(<TarjetaIndicador titulo="Productos en catálogo" valor={85} detalle="En 9 categorías" />);

    expect(screen.getByRole("heading", { name: "Productos en catálogo" })).toBeInTheDocument();
    expect(screen.getByText("85")).toBeInTheDocument();
    expect(screen.getByText("En 9 categorías")).toBeInTheDocument();
  });

  it("sin detalle no dibuja ese párrafo, y la variante danger pinta el valor en rojo", () => {
    render(<TarjetaIndicador titulo="Stock crítico" valor={3} variante="danger" />);

    expect(screen.getByText("3")).toHaveClass("text-danger");
    expect(screen.getByRole("article").querySelectorAll("p")).toHaveLength(1);
  });
});
