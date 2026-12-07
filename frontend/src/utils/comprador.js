// Reglas del formulario de compra como invitado. Son las mismas que aplica ms-ventas
// (nombre y correo obligatorios hasta 120 caracteres, RUT opcional con formato 12345678-5).
// En el front sirven para avisar antes de enviar: el backend vuelve a validar.
import { esRutValido, normalizarRut } from "./rut";

export const MAXIMO_COMPRADOR = 120;

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Devuelve el mensaje de error de un campo, o "" si está bien
export function validarCampoComprador(campo, valor) {
  const texto = valor.trim();

  if (campo === "nombre") {
    if (!texto) return "Ingresa tu nombre";
    if (texto.length > MAXIMO_COMPRADOR) return `Máximo ${MAXIMO_COMPRADOR} caracteres`;
  }

  if (campo === "correo") {
    if (!texto) return "Ingresa tu correo";
    if (texto.length > MAXIMO_COMPRADOR) return `Máximo ${MAXIMO_COMPRADOR} caracteres`;
    if (!FORMATO_CORREO.test(texto)) return "Formato de correo inválido (ejemplo: nombre@correo.cl)";
  }

  if (campo === "rut" && texto && !esRutValido(texto)) {
    return "RUT inválido. Escríbelo con guion y dígito verificador, por ejemplo 12345678-5";
  }

  return "";
}

// Valida los 3 campos. Devuelve solo los que tienen error: { correo: "..." }
export function validarComprador(datos) {
  const errores = {};

  ["nombre", "correo", "rut"].forEach((campo) => {
    const mensaje = validarCampoComprador(campo, datos[campo]);
    if (mensaje) {
      errores[campo] = mensaje;
    }
  });

  return errores;
}

// Lo que viaja a ms-ventas: textos sin espacios sobrantes y RUT sin puntos. Si no hay RUT, no se envía.
export function prepararComprador(datos) {
  const comprador = { nombre: datos.nombre.trim(), correo: datos.correo.trim() };

  if (datos.rut.trim()) {
    comprador.rut = normalizarRut(datos.rut);
  }

  return comprador;
}
