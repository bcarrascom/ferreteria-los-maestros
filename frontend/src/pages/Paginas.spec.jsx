import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AccesoRestringido from "./AccesoRestringido";
import NoEncontrada from "./NoEncontrada";
import PanelAdministrador from "./PanelAdministrador";

function renderizar(elemento) {
  render(<MemoryRouter>{elemento}</MemoryRouter>);
}

describe("páginas simples", () => {
  it("NoEncontrada ofrece volver al inicio", () => {
    renderizar(<NoEncontrada />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Página no encontrada");
    expect(screen.getByRole("link", { name: "Ir al inicio" })).toHaveAttribute("href", "/");
  });

  it("PanelAdministrador muestra la cantidad de productos que recibe", () => {
    renderizar(<PanelAdministrador cantidadProductos={85} />);
    expect(screen.getByText("85 productos en el catálogo")).toBeInTheDocument();
  });

  it("PanelAdministrador lleva a las órdenes reales", () => {
    renderizar(<PanelAdministrador cantidadProductos={85} />);
    expect(screen.getByRole("link", { name: "Ver órdenes" })).toHaveAttribute("href", "/admin/ordenes");
    expect(screen.getByRole("link", { name: "Administrar categorías" })).toHaveAttribute("href", "/admin/categorias");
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
