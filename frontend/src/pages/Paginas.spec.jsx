import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AccesoRestringido from "./AccesoRestringido";
import NoEncontrada from "./NoEncontrada";

function renderizar(elemento) {
  render(<MemoryRouter>{elemento}</MemoryRouter>);
}

describe("páginas simples", () => {
  it("NoEncontrada ofrece volver al inicio", () => {
    renderizar(<NoEncontrada />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Página no encontrada");
    expect(screen.getByRole("link", { name: "Ir al inicio" })).toHaveAttribute("href", "/");
  });

});

describe("AccesoRestringido", () => {
  it("sin sesión invita a iniciar sesión", () => {
    renderizar(<AccesoRestringido usuario={null} />);
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/acceso");
  });

  it("con sesión dice el rol y ofrece volver a la tienda", () => {
    renderizar(<AccesoRestringido usuario={{ nombre: "Camila", rol: "CLIENTE" }} />);
    expect(screen.getByText("Tu cuenta tiene el rol CLIENTE.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a la tienda" })).toHaveAttribute("href", "/");
  });
});
