import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Blogs from "./Blogs";
import { blogs } from "../data/blogs";

function renderizar() {
  render(
    <MemoryRouter>
      <Blogs />
    </MemoryRouter>
  );
}

describe("Blogs", () => {
  it("muestra una tarjeta (article) por cada artículo", () => {
    renderizar();

    expect(screen.getAllByRole("article")).toHaveLength(blogs.length);
  });

  it("cada tarjeta tiene imagen con texto alternativo, título, fecha y resumen", () => {
    renderizar();

    const tarjeta = screen.getAllByRole("article")[0];
    expect(within(tarjeta).getByRole("img", { name: "Saco de cemento gris de 25 kilos" })).toBeInTheDocument();
    expect(within(tarjeta).getByRole("heading", { name: "Cómo preparar una buena mezcla de cemento" })).toBeInTheDocument();
    expect(within(tarjeta).getByText("20 de noviembre de 2026")).toHaveAttribute("datetime", "2026-11-20");
    expect(within(tarjeta).getByText(/Proporciones, cantidad de agua/)).toBeInTheDocument();
  });

  it("cada tarjeta enlaza al detalle por su slug", () => {
    renderizar();

    expect(screen.getByRole("link", { name: "Leer artículo Cómo elegir y usar un taladro percutor" }))
      .toHaveAttribute("href", "/blogs/taladro-percutor");
  });
});
