import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Carrito from "./Carrito";
import { productosDePrueba } from "../test/catalogo";

function renderizarCarrito(carrito, alVaciar, usuario = null) {
  render(
    <MemoryRouter>
      <Carrito
        carrito={carrito}
        productos={productosDePrueba}
        usuario={usuario}
        alCambiarCantidad={vi.fn()}
        alQuitar={vi.fn()}
        alVaciar={alVaciar}
      />
    </MemoryRouter>
  );
}

describe("Carrito", () => {
  it("avisa cuando el carrito está vacío", () => {
    renderizarCarrito([], vi.fn());
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Tu carrito está vacío");
  });

  it("muestra una fila por producto y el total", () => {
    // 5990 x 2 + 9990 x 1 = 21970
    renderizarCarrito(
      [
        { codigo: "MC001", cantidad: 2 },
        { codigo: "PT001", cantidad: 1 },
      ],
      vi.fn()
    );

    expect(screen.getAllByRole("button", { name: /^Quitar/ })).toHaveLength(2);
    expect(screen.getByText("$21.970")).toBeInTheDocument();
  });

  it("no muestra productos que ya no existen", () => {
    renderizarCarrito(
      [
        { codigo: "MC001", cantidad: 1 },
        { codigo: "XX999", cantidad: 1 },
      ],
      vi.fn()
    );
    expect(screen.getAllByRole("button", { name: /^Quitar/ })).toHaveLength(1);
  });

  it("el botón Vaciar llama a la función que recibe", async () => {
    const funcionFalsa = vi.fn();
    renderizarCarrito([{ codigo: "MC001", cantidad: 1 }], funcionFalsa);

    await userEvent.click(screen.getByRole("button", { name: "Vaciar carrito" }));

    expect(funcionFalsa).toHaveBeenCalledTimes(1);
  });

  it("con el carrito vacío no ofrece ir a pagar", () => {
    renderizarCarrito([], vi.fn());
    expect(screen.queryByRole("link", { name: "Ir a pagar" })).not.toBeInTheDocument();
  });

  it.each([
    ["un invitado", null],
    ["un cliente", { id: 3, nombre: "Camila", rol: "CLIENTE" }],
  ])("a %s le muestra Ir a pagar, que lleva a /checkout", (_, usuario) => {
    renderizarCarrito([{ codigo: "MC001", cantidad: 1 }], vi.fn(), usuario);

    expect(screen.getByRole("link", { name: "Ir a pagar" })).toHaveAttribute("href", "/checkout");
  });

  it.each(["ADMINISTRADOR", "VENDEDOR"])("a un %s no le ofrece pagar y le explica por qué", (rol) => {
    renderizarCarrito([{ codigo: "MC001", cantidad: 1 }], vi.fn(), { id: 1, nombre: "Personal", rol });

    expect(screen.queryByRole("link", { name: "Ir a pagar" })).not.toBeInTheDocument();
    expect(screen.getByText(/como invitado o con una cuenta de cliente/)).toBeInTheDocument();
  });
});
