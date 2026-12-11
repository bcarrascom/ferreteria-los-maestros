import { datosEstado, formatearFecha, siguienteEstado } from "./boletas";

describe("utilidades de boletas", () => {
  it("traduce cada estado del backend a una etiqueta y un color", () => {
    expect(datosEstado("EN_PREPARACION")).toEqual({ etiqueta: "En preparación", color: "warning" });
    expect(datosEstado("ANULADA")).toEqual({ etiqueta: "Anulada", color: "danger" });
  });

  it("un estado desconocido se muestra tal cual, en gris", () => {
    expect(datosEstado("OTRO")).toEqual({ etiqueta: "OTRO", color: "secondary" });
  });

  it("una orden avanza un paso a la vez", () => {
    expect(siguienteEstado("RECIBIDA")).toBe("EN_PREPARACION");
    expect(siguienteEstado("EN_PREPARACION")).toBe("LISTA_PARA_RETIRO");
    expect(siguienteEstado("LISTA_PARA_RETIRO")).toBe("ENTREGADA");
  });

  it("entregada y anulada son finales: no hay estado siguiente", () => {
    expect(siguienteEstado("ENTREGADA")).toBeNull();
    expect(siguienteEstado("ANULADA")).toBeNull();
  });

  it("formatea la fecha en español de Chile", () => {
    expect(formatearFecha("2026-12-06T10:15:30")).toMatch(/6 de diciembre de 2026/);
  });
});
