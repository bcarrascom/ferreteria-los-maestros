// Presentación de las boletas de ms-ventas: nombre de cada estado, su color y la fecha legible.
// La lógica de qué cambio de estado se permite la decide el backend (EstadoBoleta.puedeCambiarA).

// En el mismo orden del enum EstadoBoleta de ms-ventas: RECIBIDA → EN_PREPARACION → LISTA_PARA_RETIRO → ENTREGADA
export const ESTADOS_BOLETA = {
  RECIBIDA: { etiqueta: "Recibida", color: "secondary" },
  EN_PREPARACION: { etiqueta: "En preparación", color: "warning" },
  LISTA_PARA_RETIRO: { etiqueta: "Lista para retiro", color: "info" },
  ENTREGADA: { etiqueta: "Entregada", color: "success" },
  ANULADA: { etiqueta: "Anulada", color: "danger" },
};

// Si llega un estado desconocido se muestra tal cual, en gris, en vez de romper la vista
export function datosEstado(estado) {
  return ESTADOS_BOLETA[estado] ?? { etiqueta: estado, color: "secondary" };
}

// "2026-12-06T10:15:30" → "6 de diciembre de 2026 a las 10:15 a. m."
// La fecha llega sin zona horaria y ya en hora de Chile (los servicios usan America/Santiago).
export function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString("es-CL", { dateStyle: "long", timeStyle: "short" });
}
