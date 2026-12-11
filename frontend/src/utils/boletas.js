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

// Camino normal de una orden. ANULADA no está porque no es un paso: es una salida desde cualquiera.
const SECUENCIA = ["RECIBIDA", "EN_PREPARACION", "LISTA_PARA_RETIRO", "ENTREGADA"];

// Estado al que se puede avanzar, o null si la orden ya terminó (ENTREGADA o ANULADA).
// Solo sirve para el texto del botón: el backend vuelve a revisar el cambio y responde 409 si no corresponde.
export function siguienteEstado(estado) {
  const posicion = SECUENCIA.indexOf(estado);
  if (posicion === -1 || posicion === SECUENCIA.length - 1) {
    return null;
  }
  return SECUENCIA[posicion + 1];
}

// "2026-12-06T10:15:30" → "6 de diciembre de 2026 a las 10:15 a. m."
// La fecha llega sin zona horaria y ya en hora de Chile (los servicios usan America/Santiago).
export function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString("es-CL", { dateStyle: "long", timeStyle: "short" });
}
