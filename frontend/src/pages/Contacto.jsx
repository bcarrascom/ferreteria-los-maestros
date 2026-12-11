import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import CampoFormulario from "../components/CampoFormulario";
import { MAXIMOS_CONTACTO, validarCampoContacto, validarContacto } from "../utils/contacto";

const formularioVacio = { nombre: "", correo: "", comentario: "" };

function Campo(props) {
  return <CampoFormulario idFormulario="contacto" {...props} />;
}

// Formulario de contacto con validación en tiempo real: cada campo se valida al salir de él (onBlur)
// y, desde ese momento, en cada tecla. No hay backend de contacto (decisión documentada en el ERS):
// al enviar se muestra una confirmación y el formulario queda limpio.
function Contacto() {
  const [datos, setDatos] = useState(formularioVacio);
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});
  const [confirmacion, setConfirmacion] = useState("");

  function cambiar(evento) {
    const { name, value } = evento.target;
    setDatos({ ...datos, [name]: value });
    setConfirmacion("");
    if (tocados[name]) {
      setErrores({ ...errores, [name]: validarCampoContacto(name, value) });
    }
  }

  function salir(evento) {
    const { name, value } = evento.target;
    setTocados({ ...tocados, [name]: true });
    setErrores({ ...errores, [name]: validarCampoContacto(name, value) });
  }

  function enviar(evento) {
    evento.preventDefault();
    const encontrados = validarContacto(datos);
    setErrores(encontrados);
    setTocados({ nombre: true, correo: true, comentario: true });
    if (Object.keys(encontrados).length > 0) {
      return;
    }

    setConfirmacion(`¡Gracias, ${datos.nombre.trim()}! Recibimos tu mensaje y te responderemos a ${datos.correo.trim()}.`);
    setDatos(formularioVacio);
    setTocados({});
  }

  const propiedades = { datos, errores, alCambiar: cambiar, alSalir: salir };

  return (
    <section className="container py-5" aria-labelledby="titulo-contacto">
      <h1 id="titulo-contacto">Contacto</h1>
      <p className="lead">¿Tienes una consulta sobre un producto o tu pedido? Escríbenos.</p>

      <div className="row g-5">
        <div className="col-12 col-lg-7">
          {/* role="status": el lector de pantalla anuncia la confirmación cuando aparece */}
          {confirmacion && <Alert variant="success" role="status">{confirmacion}</Alert>}

          <Form onSubmit={enviar} noValidate className="row g-3">
            <Campo
              nombre="nombre"
              etiqueta="Nombre"
              autoComplete="name"
              maxLength={MAXIMOS_CONTACTO.nombre}
              {...propiedades}
            />
            <Campo
              nombre="correo"
              etiqueta="Correo"
              tipo="email"
              autoComplete="email"
              maxLength={MAXIMOS_CONTACTO.correo}
              ayuda="Te responderemos a este correo, por ejemplo nombre@correo.cl"
              {...propiedades}
            />
            <Campo
              nombre="comentario"
              etiqueta="Comentario"
              filas={5}
              maxLength={MAXIMOS_CONTACTO.comentario}
              ayuda={`${datos.comentario.length} / ${MAXIMOS_CONTACTO.comentario} caracteres`}
              {...propiedades}
            />
            <div className="col-12">
              <Button type="submit">Enviar mensaje</Button>
            </div>
          </Form>
        </div>

        <aside className="col-12 col-lg-5" aria-labelledby="titulo-datos-contacto">
          <h2 id="titulo-datos-contacto" className="h5">También puedes encontrarnos en</h2>
          <address>
            Rengifo 320, La Serena, Región de Coquimbo
            <br />
            Teléfono: <a href="tel:+56912345678">+56 9 1234 5678</a>
            <br />
            Correo: <a href="mailto:contacto@ferreterialosmaestros.cl">contacto@ferreterialosmaestros.cl</a>
          </address>
          <h3 className="h6">Horario</h3>
          <p>Lunes a viernes de 8:30 a 19:00 · Sábados de 9:00 a 14:00</p>
        </aside>
      </div>
    </section>
  );
}

export default Contacto;
