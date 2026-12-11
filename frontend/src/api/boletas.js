// Llamadas a /api/v1/boletas de ms-ventas.
// Cada boleta viene como BoletaRespuesta:
// { id, fecha, usuarioId, nombreCliente, correoCliente, rutCliente, estado, total,
//   items: [{ codigo, nombre, precioUnitario, cantidad, subtotal }] }
import { pedir } from "./cliente";

// Compra de invitado o de CLIENTE. Responde 201 con la boleta creada.
// comprador: { nombre, correo, rut } solo para invitado; con sesión el backend lo ignora y usa el token.
// items: el carrito [{ codigo, cantidad }]. Se copian solo esos dos campos: el front NUNCA envía
// precios ni totales, los calcula ms-ventas con los precios de ms-catalogo.
export function comprar({ comprador, items }) {
  const cuerpo = {
    items: items.map(({ codigo, cantidad }) => ({ codigo, cantidad })),
  };

  if (comprador) {
    cuerpo.comprador = comprador;
  }

  return pedir("/api/v1/boletas", { metodo: "POST", cuerpo });
}

// ADMINISTRADOR y VENDEDOR. Sin estado trae todas; con estado filtra (?estado=RECIBIDA).
export function listarBoletas({ estado } = {}) {
  const consulta = estado ? `?${new URLSearchParams({ estado })}` : "";
  return pedir(`/api/v1/boletas${consulta}`);
}

// ADMINISTRADOR y VENDEDOR.
export function obtenerBoleta(id) {
  return pedir(`/api/v1/boletas/${id}`);
}

// CLIENTE: solo sus propias compras (el backend las filtra por el id del token).
export function misCompras() {
  return pedir("/api/v1/boletas/mias");
}

// ADMINISTRADOR. Solo se avanza al estado siguiente o se anula; anular repone el stock.
// 409 si el cambio no está permitido (por ejemplo, desde ENTREGADA o ANULADA).
export function cambiarEstado(id, estado) {
  return pedir(`/api/v1/boletas/${id}/estado`, { metodo: "PATCH", cuerpo: { estado } });
}

// ADMINISTRADOR. Responde 204; si la boleta no estaba anulada, el backend repone el stock.
export function eliminarBoleta(id) {
  return pedir(`/api/v1/boletas/${id}`, { metodo: "DELETE" });
}
