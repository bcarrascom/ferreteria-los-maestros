import { productosCriticos, resumenOrdenes } from "./reporte";

describe("reporte del administrador", () => {
  it("productosCriticos deja solo los de stock bajo, del más urgente al menos urgente", () => {
    const productos = [
      { codigo: "A", stock: 8, stock_bajo: true },
      { codigo: "B", stock: 50, stock_bajo: false },
      { codigo: "C", stock: 2, stock_bajo: true },
    ];

    expect(productosCriticos(productos).map((p) => p.codigo)).toEqual(["C", "A"]);
  });

  it("resumenOrdenes cuenta por estado, incluidos los estados sin órdenes", () => {
    const { cantidad, porEstado } = resumenOrdenes([
      { estado: "RECIBIDA", total: 1000 },
      { estado: "RECIBIDA", total: 2000 },
      { estado: "ENTREGADA", total: 5000 },
    ]);

    expect(cantidad).toBe(3);
    expect(porEstado).toEqual({ RECIBIDA: 2, EN_PREPARACION: 0, LISTA_PARA_RETIRO: 0, ENTREGADA: 1, ANULADA: 0 });
  });

  it("el total vendido no incluye las órdenes anuladas", () => {
    const { totalVendido } = resumenOrdenes([
      { estado: "ENTREGADA", total: 5000 },
      { estado: "ANULADA", total: 9990 },
      { estado: "RECIBIDA", total: 1000 },
    ]);

    expect(totalVendido).toBe(6000);
  });

  it("sin órdenes, todo queda en cero", () => {
    expect(resumenOrdenes([])).toEqual({
      cantidad: 0,
      porEstado: { RECIBIDA: 0, EN_PREPARACION: 0, LISTA_PARA_RETIRO: 0, ENTREGADA: 0, ANULADA: 0 },
      totalVendido: 0,
    });
  });
});
