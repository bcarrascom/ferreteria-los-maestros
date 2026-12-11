// Reglas del formulario de categorías. Son las mismas de CategoriaEntrada en ms-catalogo
// (nombre obligatorio hasta 60 caracteres, descripción opcional hasta 255), que vuelve a validar.
// Que el nombre no se repita lo revisa solo el backend (409), porque necesita la base de datos.

export const MAXIMOS_CATEGORIA = { nombre: 60, descripcion: 255 };

// Devuelve el mensaje de error de un campo, o "" si está bien
export function validarCampoCategoria(campo, valor) {
  const texto = valor.trim();

  if (campo === "nombre" && !texto) {
    return "Ingresa el nombre de la categoría";
  }
  if (texto.length > MAXIMOS_CATEGORIA[campo]) {
    return `Máximo ${MAXIMOS_CATEGORIA[campo]} caracteres`;
  }
  return "";
}

export function validarCategoria(datos) {
  const errores = {};

  Object.keys(MAXIMOS_CATEGORIA).forEach((campo) => {
    const mensaje = validarCampoCategoria(campo, datos[campo]);
    if (mensaje) {
      errores[campo] = mensaje;
    }
  });

  return errores;
}
