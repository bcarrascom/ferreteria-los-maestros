import { Form } from "react-bootstrap";

// Un campo de formulario con su mensaje de error debajo (por ejemplo, los "detalles" de un 400 del backend).
// Lo usan Acceso, Registro, AdminUsuarios, AdminCategorias, GestionProductos, Checkout y Contacto.
// Opcionales: alSalir (onBlur, para validar al dejar el campo), maxLength, ayuda (texto de sugerencia)
// y filas: si viene, el campo es un <textarea> de esa altura en vez de un <input> (comentarios largos).
function CampoFormulario({
  nombre,
  etiqueta,
  tipo = "text",
  autoComplete,
  datos,
  errores,
  alCambiar,
  alSalir,
  maxLength,
  ayuda,
  className = "col-12",
  idFormulario,
  filas,
}) {
  const id = `${nombre}-${idFormulario}`;
  const error = errores[nombre];

  // aria-describedby une el campo con su ayuda y su error: el lector de pantalla los lee al enfocar el campo
  const descripciones = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ");

  return (
    <Form.Group className={className} controlId={id}>
      <Form.Label>{etiqueta}</Form.Label>
      <Form.Control
        as={filas ? "textarea" : "input"}
        rows={filas}
        type={filas ? undefined : tipo}
        name={nombre}
        autoComplete={autoComplete}
        value={datos[nombre]}
        onChange={alCambiar}
        onBlur={alSalir}
        maxLength={maxLength}
        isInvalid={Boolean(error)}
        aria-invalid={Boolean(error)}
        aria-describedby={descripciones || undefined}
      />
      {ayuda && (
        <Form.Text id={`${id}-ayuda`} muted>
          {ayuda}
        </Form.Text>
      )}
      <Form.Control.Feedback id={`${id}-error`} type="invalid">
        {error}
      </Form.Control.Feedback>
    </Form.Group>
  );
}

export default CampoFormulario;
