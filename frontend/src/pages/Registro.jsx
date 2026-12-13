import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { registrarCliente } from "../api/auth";
import CampoFormulario from "../components/CampoFormulario";
import { MAXIMOS_CUENTA, validarCampoCuenta, validarCuenta } from "../utils/cuenta";

const formularioInicial = {
  rut: "",
  nombre: "",
  apellidos: "",
  correo: "",
  password: "",
  confirmacion: "",
  telefono: "",
  region: "",
  comuna: "",
  direccion: "",
};

// Cada campo del formulario de registro, con su error debajo.
// maxLength impide escribir más de lo que acepta ms-usuarios.
function Campo(props) {
  return <CampoFormulario idFormulario="registro" maxLength={MAXIMOS_CUENTA[props.nombre]} {...props} />;
}

function Registro({ alRegistrar }) {
  const [datos, setDatos] = useState(formularioInicial);
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Validación en tiempo real: un campo se revisa al salir de él y, desde ahí, en cada tecla.
  // Así no se marca un error mientras la persona todavía no termina de escribir.
  function cambiar(evento) {
    const { name, value } = evento.target;
    const nuevos = { ...datos, [name]: value };
    setDatos(nuevos);

    const nuevosErrores = { ...errores };
    if (tocados[name]) {
      nuevosErrores[name] = validarCampoCuenta(name, nuevos);
    }
    // Si cambia la contraseña, la confirmación puede dejar de coincidir (o empezar a coincidir)
    if (name === "password" && tocados.confirmacion) {
      nuevosErrores.confirmacion = validarCampoCuenta("confirmacion", nuevos);
    }
    setErrores(nuevosErrores);
  }

  function salir(evento) {
    const { name } = evento.target;
    setTocados({ ...tocados, [name]: true });
    setErrores({ ...errores, [name]: validarCampoCuenta(name, datos) });
  }

  async function enviar(evento) {
    evento.preventDefault();
    setError("");

    // Al enviar se revisan todos los campos, aunque la persona no haya pasado por ellos.
    // Lo que el front no puede saber (correo o RUT ya registrados) lo responde el backend con un 409.
    const encontrados = validarCuenta(datos);
    setErrores(encontrados);
    setTocados(Object.fromEntries(Object.keys(datos).map((campo) => [campo, true])));
    if (Object.keys(encontrados).length > 0) {
      return;
    }

    // La confirmación no viaja al backend
    const cuenta = { ...datos };
    delete cuenta.confirmacion;
    setEnviando(true);

    try {
      await registrarCliente(cuenta);
      alRegistrar();
    } catch (errorApi) {
      setErrores(errorApi.detalles ?? {});
      setError(errorApi.mensaje ?? "No se pudo conectar con el servidor. Intenta de nuevo.");
      setEnviando(false);
    }
  }

  const propiedades = { datos, errores, alCambiar: cambiar, alSalir: salir };

  return (
    <section className="container py-5" aria-labelledby="titulo-registro">
      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-8">
          <h1 id="titulo-registro">Crear cuenta</h1>
          <p>El registro crea una cuenta de cliente.</p>
          {error && <Alert variant="danger" role="alert">{error}</Alert>}
          <Form onSubmit={enviar} noValidate className="row g-3">
            <Campo nombre="rut" etiqueta="RUT" ayuda="Con guion y dígito verificador, por ejemplo 12345678-5" className="col-12 col-md-6" {...propiedades} />
            <Campo nombre="correo" etiqueta="Correo" tipo="email" autoComplete="email" className="col-12 col-md-6" {...propiedades} />
            <Campo nombre="nombre" etiqueta="Nombre" autoComplete="given-name" className="col-12 col-md-6" {...propiedades} />
            <Campo nombre="apellidos" etiqueta="Apellidos" autoComplete="family-name" className="col-12 col-md-6" {...propiedades} />
            <Campo nombre="password" etiqueta="Contraseña" tipo="password" autoComplete="new-password" ayuda="Entre 8 y 64 caracteres, con al menos una letra y un número" className="col-12 col-md-6" {...propiedades} />
            <Campo nombre="confirmacion" etiqueta="Confirmar contraseña" tipo="password" autoComplete="new-password" className="col-12 col-md-6" {...propiedades} />

            <h2 className="h6 mt-4 mb-0">Datos de despacho (opcionales)</h2>
            <Campo nombre="telefono" etiqueta="Teléfono" tipo="tel" autoComplete="tel" className="col-12 col-md-6" {...propiedades} />
            <Campo nombre="region" etiqueta="Región" className="col-12 col-md-6" {...propiedades} />
            <Campo nombre="comuna" etiqueta="Comuna" className="col-12 col-md-6" {...propiedades} />
            <Campo nombre="direccion" etiqueta="Dirección" autoComplete="street-address" className="col-12 col-md-6" {...propiedades} />

            <div className="col-12">
              <Button type="submit" disabled={enviando}>
                {enviando ? "Creando cuenta…" : "Crear cuenta"}
              </Button>
            </div>
          </Form>
          <p className="mt-3">¿Ya tienes cuenta? <Link to="/acceso">Iniciar sesión</Link></p>
        </div>
      </div>
    </section>
  );
}

export default Registro;
