import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { iniciarSesion } from "../api/auth";
import CampoFormulario from "../components/CampoFormulario";
import { MAXIMO_CORREO_ACCESO, validarAcceso, validarCampoAcceso } from "../utils/acceso";

const formularioInicial = { correo: "", password: "" };

function Acceso({ alAcceder }) {
  const [datos, setDatos] = useState(formularioInicial);
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Validación en tiempo real, igual que en Registro: al salir del campo y, desde ahí, en cada tecla
  function cambiar(evento) {
    const { name, value } = evento.target;
    setDatos({ ...datos, [name]: value });
    if (tocados[name]) {
      setErrores({ ...errores, [name]: validarCampoAcceso(name, value) });
    }
  }

  function salir(evento) {
    const { name, value } = evento.target;
    setTocados({ ...tocados, [name]: true });
    setErrores({ ...errores, [name]: validarCampoAcceso(name, value) });
  }

  async function enviar(evento) {
    evento.preventDefault();
    setError("");

    // Con un campo vacío o un correo mal escrito no se llama al servidor
    const encontrados = validarAcceso(datos);
    setErrores(encontrados);
    setTocados({ correo: true, password: true });
    if (Object.keys(encontrados).length > 0) {
      return;
    }

    setEnviando(true);
    try {
      await iniciarSesion(datos.correo.trim(), datos.password);
      alAcceder();
    } catch (errorApi) {
      // El backend responde el mismo mensaje si el correo no existe o la contraseña es incorrecta
      setError(errorApi.mensaje ?? "No se pudo conectar con el servidor. Intenta de nuevo.");
      setEnviando(false);
    }
  }

  const propiedades = { datos, errores, alCambiar: cambiar, alSalir: salir };

  return (
    <section className="container py-5" aria-labelledby="titulo-acceso">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">
          <h1 id="titulo-acceso">Iniciar sesión</h1>
          <p>Ingresa con tu correo y contraseña para comprar o entrar a tu panel.</p>
          {error && <Alert variant="danger" role="alert">{error}</Alert>}
          <Form onSubmit={enviar} noValidate>
            <CampoFormulario
              idFormulario="acceso"
              nombre="correo"
              etiqueta="Correo"
              tipo="email"
              autoComplete="email"
              maxLength={MAXIMO_CORREO_ACCESO}
              className="mb-3"
              {...propiedades}
            />
            <CampoFormulario
              idFormulario="acceso"
              nombre="password"
              etiqueta="Contraseña"
              tipo="password"
              autoComplete="current-password"
              className="mb-3"
              {...propiedades}
            />
            <Button type="submit" disabled={enviando}>
              {enviando ? "Ingresando…" : "Ingresar"}
            </Button>
          </Form>
          <p className="mt-3 mb-2">Cuentas de demostración (contraseña <code>Maestros2026</code>):</p>
          <ul>
            <li>cliente@ferreteria.cl</li>
            <li>vendedor@ferreteria.cl</li>
            <li>admin@ferreteria.cl</li>
          </ul>
          <p>
            ¿Aún no tienes cuenta? <Link to="/registro">Crear cuenta</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default Acceso;
