import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import DetalleBlog from "./DetalleBlog";
import { productosDePrueba } from "../test/catalogo";

function renderizar(slug, productos = productosDePrueba) {
  render(
    <MemoryRouter initialEntries={[`/blogs/${slug}`]}>
      <Routes>
        <Route path="/blogs/:slug" element={<DetalleBlog productos={productos} />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("DetalleBlog", () => {
  it("muestra el artículo que indica el slug de la URL", () => {
    renderizar("taladro-percutor");

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Cómo elegir y usar un taladro percutor");
    expect(screen.getByRole("img", { name: "Taladro percutor eléctrico" })).toBeInTheDocument();
  });

  it("el paso a paso es una lista ordenada", () => {
    renderizar("mezcla-de-cemento");

    const pasos = within(screen.getByRole("region", { name: "Paso a paso" })).getByRole("list");
    expect(pasos.tagName).toBe("OL");
    expect(within(pasos).getAllByRole("listitem")).toHaveLength(5);
  });

  it("enlaza a los productos del catálogo que se usan en el trabajo", () => {
    renderizar("mezcla-de-cemento");

    const relacionados = screen.getByRole("complementary");
    expect(within(relacionados).getByRole("link", { name: "Cemento Polpaico gris 25 kg" }))
      .toHaveAttribute("href", "/catalogo/MC001");
  });

  it("si el catálogo aún no carga, invita a revisar el catálogo", () => {
    renderizar("taladro-percutor", []);

    expect(within(screen.getByRole("complementary")).getByRole("link", { name: "catálogo" }))
      .toHaveAttribute("href", "/catalogo");
  });

  it("un slug que no existe muestra artículo no encontrado", () => {
    renderizar("no-existe");

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Artículo no encontrado");
    expect(screen.getByRole("link", { name: "Ver todos los artículos" })).toHaveAttribute("href", "/blogs");
  });
});
