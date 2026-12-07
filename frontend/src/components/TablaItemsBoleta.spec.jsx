import { render, screen, within } from "@testing-library/react";
import TablaItemsBoleta from "./TablaItemsBoleta";

const items = [
  { codigo: "MC001", nombre: "Cemento Polpaico gris 25 kg", precioUnitario: 5990, cantidad: 2, subtotal: 11980 },
  { codigo: "PT001", nombre: "Pintura látex interior 1 galón blanco", precioUnitario: 9990, cantidad: 1, subtotal: 9990 },
];

describe("TablaItemsBoleta", () => {
  it("dibuja una fila por producto con los precios que recibe por props", () => {
    render(<TablaItemsBoleta items={items} total={21970} />);

    const filas = screen.getAllByRole("row");
    expect(filas).toHaveLength(4); // encabezado + 2 productos + total
    expect(within(filas[1]).getByText("Cemento Polpaico gris 25 kg")).toBeInTheDocument();
    expect(within(filas[1]).getByText("$11.980")).toBeInTheDocument();
  });

  it("muestra el total en el pie de la tabla", () => {
    render(<TablaItemsBoleta items={items} total={21970} />);

    expect(within(screen.getByRole("row", { name: /Total/ })).getByText("$21.970")).toBeInTheDocument();
  });
});
