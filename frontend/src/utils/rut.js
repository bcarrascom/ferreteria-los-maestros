// Validación de RUT por formato: 7 u 8 dígitos, un guion y el dígito verificador (un número o K).
// Es la misma regla que aplican ms-usuarios y ms-ventas en el servidor.
// En el front solo sirve para avisar antes de enviar: el backend vuelve a validar.

// 7 u 8 dígitos, guion, y un dígito o K al final
const FORMATO_RUT = /^\d{7,8}-[\dK]$/;

// "12.345.678-k" → "12345678-K"
export function normalizarRut(rut) {
  return rut.replace(/\./g, "").replace(/\s/g, "").toUpperCase();
}

export function esRutValido(rut) {
  return FORMATO_RUT.test(normalizarRut(rut));
}
