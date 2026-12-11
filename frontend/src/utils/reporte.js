// Cálculos del reporte del panel de administración. Son funciones puras: reciben las listas
// que ya entregaron las APIs (productos de ms-catalogo y boletas de ms-ventas) y devuelven los números.
import { ESTADOS_BOLETA } from "./boletas";

// Productos en stock crítico (stock <= stock mínimo). La marca stock_bajo la calcula ms-catalogo.
// Se ordenan del más urgente (menos stock) al menos urgente.
export function productosCriticos(productos) {
  return productos
    .filter((producto) => producto.stock_bajo)
    .sort((a, b) => a.stock - b.stock);
}

// Cantidad de órdenes por estado y total vendido.
// Las anuladas no cuentan como venta: su stock volvió al catálogo y no se cobraron.
export function resumenOrdenes(boletas) {
  // Todos los estados parten en 0, para que el reporte muestre también los que no tienen órdenes
  const porEstado = Object.fromEntries(Object.keys(ESTADOS_BOLETA).map((estado) => [estado, 0]));
  let totalVendido = 0;

  boletas.forEach((boleta) => {
    porEstado[boleta.estado] += 1;
    if (boleta.estado !== "ANULADA") {
      totalVendido += boleta.total;
    }
  });

  return { cantidad: boletas.length, porEstado, totalVendido };
}
