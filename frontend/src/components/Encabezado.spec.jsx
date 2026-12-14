import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Encabezado from "./Encabezado";

describe("Encabezado", () => {
  it("muestra la cantidad del carrito que recibe", () => {
    render(
      <MemoryRouter>
        <Encabezado cantidadCarrito={3} />
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: /carrito/i })).toHaveTextContent("3");
  });

  it("marca como activa la página actual", () => {
    render(
      <MemoryRouter initialEntries={["/catalogo"]}>
        <Encabezado cantidadCarrito={0} />
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Catálogo" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Inicio" })).not.toHaveAttribute("aria-current");
  });

  it("con sesión muestra el nombre y el rol, y Cerrar sesión avisa a App", async () => {
    const alCerrarSesion = vi.fn();
    render(
      <MemoryRouter>
        <Encabezado
          cantidadCarrito={0}
          usuario={{ id: 1, nombre: "Alex Muñoz Herrera", rol: "ADMINISTRADOR" }}
          alCerrarSesion={alCerrarSesion}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Alex Muñoz Herrera")).toBeInTheDocument();
    expect(screen.getByText("ADMINISTRADOR")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Iniciar sesión" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    expect(alCerrarSesion).toHaveBeenCalledTimes(1);
  });
});
