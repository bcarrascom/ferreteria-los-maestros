import { useEffect, useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { actualizarUsuario, crearUsuario, eliminarUsuario, listarUsuarios } from "../api/usuarios";
import CampoFormulario from "../components/CampoFormulario";
import ModalConfirmacion from "../components/ModalConfirmacion";
import { MAXIMOS_CUENTA, validarCampoCuenta, validarCuenta } from "../utils/cuenta";
import { rolesUsuario } from "../utils/usuarios";

const formularioInicial = { rut: "", nombre: "", apellidos: "", correo: "", password: "", rol: "CLIENTE" };

// maxLength impide escribir más de lo que acepta ms-usuarios
function Campo(props) {
  return (
    <CampoFormulario
      idFormulario="nuevo-usuario"
      className="col-12 col-md-6 col-lg-4"
      maxLength={MAXIMOS_CUENTA[props.nombre]}
      {...props}
    />
  );
}

// Administración de usuarios contra ms-usuarios: cada cambio llama a la API y luego recarga la lista.
// Las reglas (correo o RUT duplicado, no quitarse el propio rol, último administrador) las aplica el backend.
function AdminUsuarios({ usuarioActual }) {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [version, setVersion] = useState(0);        // al cambiar, se vuelve a pedir la lista
  const [datos, setDatos] = useState(formularioInicial);
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [porEliminar, setPorEliminar] = useState(null);   // usuario a confirmar; null = modal cerrado
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    let vigente = true;      // si la vista se cierra antes de que responda, no se actualiza el estado
    listarUsuarios()
      .then((lista) => vigente && setUsuarios(lista))
      .catch((errorApi) => vigente && setError(errorApi.mensaje ?? "No se pudo cargar la lista de usuarios."))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [version]);

  // Validación en tiempo real, igual que en Registro: al salir del campo y, desde ahí, en cada tecla
  function cambiar(evento) {
    const { name, value } = evento.target;
    const nuevos = { ...datos, [name]: value };
    setDatos(nuevos);
    if (tocados[name]) {
      setErrores({ ...errores, [name]: validarCampoCuenta(name, nuevos) });
    }
  }

  function salir(evento) {
    const { name } = evento.target;
    setTocados({ ...tocados, [name]: true });
    setErrores({ ...errores, [name]: validarCampoCuenta(name, datos) });
  }

  // Ejecuta una llamada a la API, muestra el resultado y recarga la lista
  async function ejecutar(accion, mensajeExito) {
    setError("");
    setAviso("");
    try {
      await accion();
      setAviso(mensajeExito);
      setVersion(version + 1);
      return true;
    } catch (errorApi) {
      setError(errorApi.mensaje ?? "No se pudo conectar con el servidor.");
      setErrores(errorApi.detalles ?? {});
      return false;
    }
  }

  async function crear(evento) {
    evento.preventDefault();

    // Se revisan todos los campos antes de llamar a la API. El rol siempre tiene un valor elegido.
    const encontrados = validarCuenta(datos);
    setErrores(encontrados);
    setTocados(Object.fromEntries(Object.keys(datos).map((campo) => [campo, true])));
    if (Object.keys(encontrados).length > 0) {
      return;
    }

    const creado = await ejecutar(() => crearUsuario({ ...datos, activo: true }), `Se creó la cuenta de ${datos.nombre}.`);
    if (creado) {
      // Formulario limpio y sin errores para la siguiente cuenta
      setDatos(formularioInicial);
      setTocados({});
    }
  }

  // El PUT necesita el usuario completo; password vacía = no cambiarla
  function cambiarRol(usuario, rol) {
    ejecutar(() => actualizarUsuario(usuario.id, { ...usuario, rol, password: "" }), `${usuario.nombre} ahora es ${rol}.`);
  }

  // Se llama desde el botón "Eliminar" del modal. Mientras la API responde, los botones del modal
  // quedan deshabilitados (procesando) para que un doble clic no mande dos DELETE.
  async function confirmarEliminacion() {
    setProcesando(true);
    await ejecutar(() => eliminarUsuario(porEliminar.id), `Se eliminó la cuenta de ${porEliminar.nombre}.`);
    setProcesando(false);
    setPorEliminar(null);
  }

  const propiedades = { datos, errores, alCambiar: cambiar, alSalir: salir };

  return (
    <section className="container py-5" aria-labelledby="titulo-usuarios">
      <h1 id="titulo-usuarios">Usuarios y roles</h1>
      <p>El administrador puede crear cuentas con cualquier rol, cambiar roles y eliminar cuentas.</p>
      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}

      <h2 className="h5">Nueva cuenta</h2>
      <Form onSubmit={crear} noValidate className="row g-3 mb-5">
        <Campo nombre="rut" etiqueta="RUT" ayuda="Por ejemplo 12345678-5" {...propiedades} />
        <Campo nombre="nombre" etiqueta="Nombre" {...propiedades} />
        <Campo nombre="apellidos" etiqueta="Apellidos" {...propiedades} />
        <Campo nombre="correo" etiqueta="Correo" tipo="email" {...propiedades} />
        <Campo nombre="password" etiqueta="Contraseña" tipo="password" autoComplete="new-password" ayuda="8 a 64 caracteres, con letras y números" {...propiedades} />
        <Form.Group className="col-12 col-md-6 col-lg-2" controlId="nuevo-usuario-rol">
          <Form.Label>Rol</Form.Label>
          <Form.Select name="rol" value={datos.rol} onChange={cambiar}>
            {rolesUsuario.map((rol) => <option key={rol} value={rol}>{rol}</option>)}
          </Form.Select>
        </Form.Group>
        <div className="col-12 col-lg-2 d-flex align-items-end">
          <Button type="submit" className="w-100">Crear</Button>
        </div>
      </Form>

      {cargando ? (
        <p>Cargando usuarios…</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead><tr><th>Nombre</th><th>Correo</th><th>RUT</th><th>Rol</th><th>Acción</th></tr></thead>
            <tbody>
              {usuarios.map((usuario) => {
                const esPropia = usuario.id === usuarioActual.id;
                return (
                  <tr key={usuario.id}>
                    <td>{usuario.nombre} {usuario.apellidos}</td>
                    <td>{usuario.correo}</td>
                    <td>{usuario.rut}</td>
                    <td>
                      <Form.Select
                        aria-label={`Rol de ${usuario.nombre}`}
                        value={usuario.rol}
                        disabled={esPropia}
                        onChange={(evento) => cambiarRol(usuario, evento.target.value)}
                      >
                        {rolesUsuario.map((rol) => <option key={rol} value={rol}>{rol}</option>)}
                      </Form.Select>
                    </td>
                    <td>
                      <Button variant="outline-danger" size="sm" disabled={esPropia} onClick={() => setPorEliminar(usuario)}>
                        Eliminar
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="small text-body-secondary">
        No puedes cambiar el rol ni eliminar la cuenta con la que iniciaste sesión.
      </p>

      <ModalConfirmacion
        mostrar={porEliminar !== null}
        titulo="Eliminar cuenta"
        texto={`¿Eliminar la cuenta de ${porEliminar?.nombre} ${porEliminar?.apellidos}? No se puede deshacer.`}
        textoBoton="Eliminar cuenta"
        procesando={procesando}
        alConfirmar={confirmarEliminacion}
        alCancelar={() => setPorEliminar(null)}
      />
    </section>
  );
}

export default AdminUsuarios;
