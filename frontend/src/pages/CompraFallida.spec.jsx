import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CompraFallida from "./CompraFallida";

function renderizarConState(state) {
  render(
    <MemoryRouter initialEntries={[{ pathname: "/compra/fallida", state }]}>
      <CompraFallida />
    </MemoryRouter>
  );
}

describe("CompraFallida", () => {
  it("muestra el motivo que envió el backend", () => {
    renderizarConState({ mensaje: "Stock insuficiente para MC001: solicitado 5, disponible 3" });

    expect(screen.getByRole("alert")).toHaveTextContent("Stock insuficiente para MC001: solicitado 5, disponible 3");
  });

  it("sin motivo muestra un mensaje general", () => {
    renderizarConState(null);

    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos completar tu compra.");
  });

  it("ofrece volver al carrito o reintentar el pago", () => {
    renderizarConState(null);

    expect(screen.getByRole("link", { name: "Volver al carrito" })).toHaveAttribute("href", "/carrito");
    expect(screen.getByRole("link", { name: "Reintentar" })).toHaveAttribute("href", "/checkout");
  });
});
