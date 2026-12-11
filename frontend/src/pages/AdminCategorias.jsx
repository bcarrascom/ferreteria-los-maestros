import { useEffect, useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { actualizarCategoria, crearCategoria, eliminarCategoria, listarCategorias } from "../api/categorias";
import CampoFormulario from "../components/CampoFormulario";
import ModalConfirmacion from "../components/ModalConfirmacion";
import { MAXIMOS_CATEGORIA, validarCampoCategoria, validarCategoria } from "../utils/reglasCategoria";

const formularioVacio = { nombre: "", descripcion: "" };

function Campo(props) {
  return <CampoFormulario idFormulario="categoria" {...props} />;
}

// Mantenedor de categorías (CRUD contra ms-catalogo). Un mismo formulario sirve para crear y para editar:
// si "editando" tiene una categoría, guardar hace PUT; si es null, hace POST.
// alCambiarCatalogo: App vuelve a pedir los productos, porque muestran el nombre de su categoría.
function AdminCategorias({ alCambiarCatalogo = () => {} }) {
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [version, setVersion] = useState(0);          // al cambiar, se vuelve a pedir la lista
  const [datos, setDatos] = useState(formularioVacio);
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});
  const [editando, setEditando] = useState(null);     // categoría que se está editando, o null si se crea una nueva
  const [porEliminar, setPorEliminar] = useState(null); // categoría del Modal de confirmación, o null si está cerrado
  const [procesando, setProcesando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    listarCategorias()
      .then((lista) => vigente && setCategorias(lista))
      .catch((errorApi) => vigente && setError(errorApi.mensaje ?? "No se pudieron cargar las categorías."))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [version]);

  function cambiar(evento) {
    const { name, value } = evento.target;
    setDatos({ ...datos, [name]: value });
    if (tocados[name]) {
      setErrores({ ...errores, [name]: validarCampoCategoria(name, value) });
    }
  }

  function salir(evento) {
    const { name, value } = evento.target;
    setTocados({ ...tocados, [name]: true });
    setErrores({ ...errores, [name]: validarCampoCategoria(name, value) });
  }

  function limpiarFormulario() {
    setDatos(formularioVacio);
    setErrores({});
    setTocados({});
    setEditando(null);
  }

  function empezarEdicion(categoria) {
    setEditando(categoria);
    setDatos({ nombre: categoria.nombre, descripcion: categoria.descripcion ?? "" });
    setErrores({});
    setTocados({});
    setAviso("");
    setError("");
  }

  async function guardar(evento) {
    evento.preventDefault();
    const encontrados = validarCategoria(datos);
    setErrores(encontrados);
    setTocados({ nombre: true, descripcion: true });
    if (Object.keys(encontrados).length > 0) {
      return;
    }

    const cuerpo = { nombre: datos.nombre.trim(), descripcion: datos.descripcion.trim() };
    setAviso("");
    setError("");
    try {
      if (editando) {
        await actualizarCategoria(editando.id, cuerpo);
        setAviso(`Se actualizó la categoría ${cuerpo.nombre}.`);
        alCambiarCatalogo();
      } else {
        await crearCategoria(cuerpo);
        setAviso(`Se creó la categoría ${cuerpo.nombre}.`);
      }
      limpiarFormulario();
      setVersion(version + 1);
    } catch (errorApi) {
      // 409 si el nombre ya existe; 400 con "detalles" por campo si no pasó la validación del backend
      setError(errorApi.mensaje ?? "No se pudo guardar la categoría.");
      setErrores(errorApi.detalles ?? {});
    }
  }

  async function confirmarEliminacion() {
    setProcesando(true);
    setAviso("");
    setError("");
    try {
      await eliminarCategoria(porEliminar.id);
      setAviso(`Se eliminó la categoría ${porEliminar.nombre}.`);
      if (editando?.id === porEliminar.id) {
        limpiarFormulario();
      }
      setVersion(version + 1);
    } catch (errorApi) {
      // 409 si la categoría todavía tiene productos
      setError(errorApi.mensaje ?? "No se pudo eliminar la categoría.");
    } finally {
      setProcesando(false);
      setPorEliminar(null);
    }
  }

  const propiedades = { datos, errores, alCambiar: cambiar, alSalir: salir };

  return (
    <section className="container py-5" aria-labelledby="titulo-categorias">
      <h1 id="titulo-categorias">Categorías</h1>
      <p>Organiza el catálogo. Una categoría solo se puede eliminar cuando ya no tiene productos.</p>
      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}

      <h2 className="h5">{editando ? `Editar categoría: ${editando.nombre}` : "Nueva categoría"}</h2>
      <Form onSubmit={guardar} noValidate className="row g-3 mb-5">
        <Campo
          nombre="nombre"
          etiqueta="Nombre"
          maxLength={MAXIMOS_CATEGORIA.nombre}
          className="col-12 col-md-4"
          {...propiedades}
        />
        <Campo
          nombre="descripcion"
          etiqueta="Descripción (opcional)"
          filas={2}
          maxLength={MAXIMOS_CATEGORIA.descripcion}
          ayuda={`${datos.descripcion.length} / ${MAXIMOS_CATEGORIA.descripcion} caracteres`}
          className="col-12 col-md-8"
          {...propiedades}
        />
        <div className="col-12 d-flex flex-wrap gap-2">
          <Button type="submit">{editando ? "Guardar cambios" : "Crear categoría"}</Button>
          {editando && (
            <Button variant="outline-secondary" onClick={limpiarFormulario}>Cancelar edición</Button>
          )}
        </div>
      </Form>

      {cargando ? (
        <p>Cargando categorías…</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Descripción</th>
                <th scope="col" className="text-end">Productos</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categorias.map((categoria) => (
                <tr key={categoria.id}>
                  <td>{categoria.nombre}</td>
                  <td>{categoria.descripcion || "—"}</td>
                  <td className="text-end">{categoria.cantidadProductos}</td>
                  <td>
                    <div className="d-flex flex-wrap gap-2">
                      <Button variant="outline-primary" size="sm" onClick={() => empezarEdicion(categoria)}>
                        Editar{" "}<span className="visually-hidden">{categoria.nombre}</span>
                      </Button>
                      <Button variant="outline-danger" size="sm" onClick={() => setPorEliminar(categoria)}>
                        Eliminar{" "}<span className="visually-hidden">{categoria.nombre}</span>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ModalConfirmacion
        mostrar={porEliminar !== null}
        titulo="Eliminar categoría"
        texto={`¿Eliminar la categoría ${porEliminar?.nombre}? No se puede deshacer.`}
        textoBoton="Eliminar categoría"
        procesando={procesando}
        alConfirmar={confirmarEliminacion}
        alCancelar={() => setPorEliminar(null)}
      />
    </section>
  );
}

export default AdminCategorias;
