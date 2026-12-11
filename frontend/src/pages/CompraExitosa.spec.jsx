import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import CompraExitosa from "./CompraExitosa";

// Precios distintos a los del catálogo a propósito: la página debe mostrar los que devolvió el backend
const boletaInvitado = {
  id: 41,
  fecha: "2026-12-06T10:15:30",
  usuarioId: null,
  nombreCliente: "Juan Pérez",
  correoCliente: "juan@correo.cl",
  rutCliente: null,
  estado: "RECIBIDA",
  total: 26000,
  items: [
    { codigo: "MC001", nombre: "Cemento Polpaico gris 25 kg", precioUnitario: 6000, cantidad: 2, subtotal: 12000 },
    { codigo: "PT001", nombre: "Pintura látex interior 1 galón blanco", precioUnitario: 14000, cantidad: 1, subtotal: 14000 },
  ],
};

function renderizarConState(state) {
  render(
    <MemoryRouter initialEntries={[{ pathname: "/compra/exitosa", state }]}>
      <Routes>
        <Route path="/compra/exitosa" element={<CompraExitosa />} />
        <Route path="/" element={<p>Página de inicio</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("CompraExitosa", () => {
  it("muestra el número, la fecha, el cliente y el estado de la boleta", () => {
    renderizarConState({ boleta: boletaInvitado });

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("¡Compra realizada!");
    expect(screen.getByText("N° 41")).toBeInTheDocument();
    expect(screen.getByText(/6 de diciembre de 2026/)).toBeInTheDocument();
    expect(screen.getByText("Juan Pérez")).toBeInTheDocument();
    expect(screen.getByText("Recibida")).toBeInTheDocument();
  });

  it("muestra los precios y el total que devolvió el backend", () => {
    renderizarConState({ boleta: boletaInvitado });

    expect(screen.getAllByRole("row")).toHaveLength(4); // encabezado + 2 productos + total
    expect(screen.getByText("$6.000")).toBeInTheDocument();
    expect(screen.getByText("$26.000")).toBeInTheDocument();
  });

  it("el RUT y Ver mis compras solo aparecen cuando corresponden", () => {
    renderizarConState({ boleta: boletaInvitado });

    expect(screen.queryByText("RUT")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Ver mis compras" })).not.toBeInTheDocument();
  });

  it("a un cliente con cuenta le ofrece ver sus compras y muestra su RUT", () => {
    renderizarConState({ boleta: { ...boletaInvitado, usuarioId: 3, rutCliente: "11111111-1" } });

    expect(screen.getByText("11111111-1")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver mis compras" })).toHaveAttribute("href", "/cuenta");
  });

  it("si se entra sin boleta redirige al inicio", () => {
    renderizarConState(null);

    expect(screen.getByText("Página de inicio")).toBeInTheDocument();
  });
});
