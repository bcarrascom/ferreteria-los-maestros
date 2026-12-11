// Reglas del formulario de contacto. No hay backend de contacto: la validación vive solo en el front.
import { esCorreoValido } from "./correo";

export const MAXIMOS_CONTACTO = { nombre: 100, correo: 100, comentario: 500 };

// Devuelve el mensaje de error de un campo, o "" si está bien
export function validarCampoContacto(campo, valor) {
  const texto = valor.trim();
  const maximo = MAXIMOS_CONTACTO[campo];

  if (campo === "nombre" && !texto) return "Ingresa tu nombre";
  if (campo === "correo" && !texto) return "Ingresa tu correo";
  if (campo === "comentario" && !texto) return "Escribe tu consulta";

  if (texto.length > maximo) return `Máximo ${maximo} caracteres`;

  if (campo === "correo" && !esCorreoValido(texto)) {
    return "Formato de correo inválido (ejemplo: nombre@correo.cl)";
  }

  return "";
}

// Valida los 3 campos. Devuelve solo los que tienen error: { correo: "..." }
export function validarContacto(datos) {
  const errores = {};

  Object.keys(MAXIMOS_CONTACTO).forEach((campo) => {
    const mensaje = validarCampoContacto(campo, datos[campo]);
    if (mensaje) {
      errores[campo] = mensaje;
    }
  });

  return errores;
}
