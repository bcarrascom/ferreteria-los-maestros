// Formato de correo: algo, una @, algo, un punto y algo (nombre@correo.cl). Sin espacios.
// Lo usan el checkout y el formulario de contacto.
const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function esCorreoValido(correo) {
  return FORMATO_CORREO.test(correo);
}
