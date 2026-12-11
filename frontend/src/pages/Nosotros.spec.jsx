import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Nosotros from "./Nosotros";
import { equipo, historia, valores } from "../data/nosotros";

function renderizar() {
  render(
    <MemoryRouter>
      <Nosotros />
    </MemoryRouter>
  );
}

describe("Nosotros", () => {
  it("muestra la historia como una lista ordenada, un hito por año", () => {
    renderizar();

    const lineaTiempo = within(screen.getByRole("region", { name: "Nuestra historia" })).getByRole("list");
    expect(lineaTiempo.tagName).toBe("OL");
    expect(within(lineaTiempo).getAllByRole("listitem")).toHaveLength(historia.length);
    expect(within(lineaTiempo).getByText("2004")).toBeInTheDocument();
  });

  it("muestra a cada persona del equipo en su propio article", () => {
    renderizar();

    const articulos = screen.getAllByRole("article");
    expect(articulos).toHaveLength(equipo.length);
    expect(within(articulos[0]).getByRole("heading", { name: "Jorge Muñoz" })).toBeInTheDocument();
  });

  it("muestra los valores como términos y definiciones", () => {
    renderizar();

    expect(screen.getAllByRole("term")).toHaveLength(valores.length);
    expect(screen.getByText("Honestidad con el stock").tagName).toBe("DT");
  });

  it("incluye el video embebido con título y pie de figura", () => {
    renderizar();

    const video = screen.getByTitle("Video: Morteros y mezclas de cemento correctos");
    expect(video.tagName).toBe("IFRAME");
    expect(video).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/0kYt6H7r_ew");
    expect(screen.getByRole("figure")).toHaveTextContent("por Arquitecto Marcelo Seia");
  });
});
