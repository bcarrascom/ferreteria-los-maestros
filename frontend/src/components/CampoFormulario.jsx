import { Form } from "react-bootstrap";

// Un campo de formulario con su mensaje de error debajo (por ejemplo, los "detalles" de un 400 del backend).
// Lo usan Registro, AdminUsuarios, GestionProductos y Checkout.
// Opcionales: alSalir (onBlur, para validar al dejar el campo), maxLength y ayuda (texto de sugerencia).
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
}) {
  const id = `${nombre}-${idFormulario}`;
  const error = errores[nombre];

  // aria-describedby une el campo con su ayuda y su error: el lector de pantalla los lee al enfocar el campo
  const descripciones = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ");

  return (
    <Form.Group className={className} controlId={id}>
      <Form.Label>{etiqueta}</Form.Label>
      <Form.Control
        type={tipo}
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
