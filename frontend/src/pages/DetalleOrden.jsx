import { useEffect, useState } from "react";
import { Alert, Button, Modal } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import { cambiarEstado, eliminarBoleta, obtenerBoleta } from "../api/boletas";
import InsigniaEstado from "../components/InsigniaEstado";
import TablaItemsBoleta from "../components/TablaItemsBoleta";
import { datosEstado, formatearFecha, siguienteEstado } from "../utils/boletas";

// Texto del Modal de confirmación para cada acción del administrador
function confirmacion(accion, boleta) {
  if (accion === "avanzar") {
    return {
      titulo: "Cambiar estado",
      texto: `La orden N° ${boleta.id} pasará a "${datosEstado(siguienteEstado(boleta.estado)).etiqueta}".`,
      boton: "Cambiar estado",
      variante: "primary",
    };
  }
  if (accion === "anular") {
    return {
      titulo: "Anular orden",
      texto: `La orden N° ${boleta.id} quedará anulada y sus productos vuelven al stock. No se puede deshacer.`,
      boton: "Anular orden",
      variante: "danger",
    };
  }
  return {
    titulo: "Eliminar orden",
    texto: `La orden N° ${boleta.id} se borrará definitivamente. Si no estaba anulada, sus productos vuelven al stock.`,
    boton: "Eliminar orden",
    variante: "danger",
  };
}

// Detalle de una orden (GET /api/v1/boletas/{id}).
// Props: rutaBase ("/admin/ordenes" o "/vendedor/ordenes") para volver a la lista;
// puedeGestionar (solo el ADMINISTRADOR) muestra los botones de cambiar estado, anular y eliminar;
// alCambiarStock avisa a App que vuelva a pedir el catálogo, porque anular y eliminar reponen stock.
// Ocultar los botones al VENDEDOR es interfaz: ms-ventas igual le respondería 403.
function DetalleOrden({ rutaBase, puedeGestionar = false, alCambiarStock = () => {} }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [boleta, setBoleta] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [accion, setAccion] = useState(null);           // "avanzar" | "anular" | "eliminar" | null (Modal cerrado)
  const [procesando, setProcesando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    obtenerBoleta(id)
      .then((encontrada) => vigente && setBoleta(encontrada))
      .catch((errorApi) => vigente && setErrorCarga(errorApi.mensaje ?? "No se pudo cargar la orden."))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [id]);

  async function confirmar() {
    setProcesando(true);
    setAviso("");
    setError("");
    try {
      if (accion === "eliminar") {
        await eliminarBoleta(boleta.id);
        alCambiarStock();
        navigate(rutaBase, { replace: true, state: { aviso: `Se eliminó la orden N° ${boleta.id}.` } });
        return;
      }
      const nuevoEstado = accion === "anular" ? "ANULADA" : siguienteEstado(boleta.estado);
      const actualizada = await cambiarEstado(boleta.id, nuevoEstado);
      setBoleta(actualizada);
      setAviso(`La orden quedó en estado "${datosEstado(actualizada.estado).etiqueta}".`);
      if (accion === "anular") {
        alCambiarStock();
      }
    } catch (errorApi) {
      // Por ejemplo, 409 si otro administrador ya la cambió
      setError(errorApi.mensaje ?? "No se pudo completar la acción.");
    } finally {
      setProcesando(false);
      setAccion(null);
    }
  }

  if (cargando) {
    return <p className="container py-5">Cargando orden…</p>;
  }

  if (errorCarga) {
    return (
      <section className="container py-5" aria-labelledby="titulo-orden">
        <h1 id="titulo-orden">Orden no disponible</h1>
        <Alert variant="danger" role="alert">{errorCarga}</Alert>
        <Link to={rutaBase} className="btn btn-outline-primary">Volver a órdenes</Link>
      </section>
    );
  }

  const siguiente = siguienteEstado(boleta.estado);
  const modal = accion ? confirmacion(accion, boleta) : null;

  return (
    <section className="container py-5" aria-labelledby="titulo-orden">
      <h1 id="titulo-orden">Orden N° {boleta.id}</h1>
      {aviso && <Alert variant="success">{aviso}</Alert>}
      {error && <Alert variant="danger" role="alert">{error}</Alert>}

      <div className="row g-4">
        <section className="col-12 col-lg-4" aria-labelledby="titulo-datos-orden">
          <h2 id="titulo-datos-orden" className="h5">Datos del cliente</h2>
          <dl className="row mb-0">
            <dt className="col-5">Fecha</dt>
            <dd className="col-7">{formatearFecha(boleta.fecha)}</dd>
            <dt className="col-5">Cliente</dt>
            <dd className="col-7">{boleta.nombreCliente}</dd>
            <dt className="col-5">Correo</dt>
            <dd className="col-7 text-break">{boleta.correoCliente}</dd>
            {boleta.rutCliente && (
              <>
                <dt className="col-5">RUT</dt>
                <dd className="col-7">{boleta.rutCliente}</dd>
              </>
            )}
            <dt className="col-5">Compra</dt>
            <dd className="col-7">{boleta.usuarioId != null ? "Con cuenta de cliente" : "Como invitado"}</dd>
            <dt className="col-5">Estado</dt>
            <dd className="col-7"><InsigniaEstado estado={boleta.estado} /></dd>
          </dl>
        </section>

        <section className="col-12 col-lg-8" aria-labelledby="titulo-productos-orden">
          <h2 id="titulo-productos-orden" className="h5">Productos</h2>
          <TablaItemsBoleta items={boleta.items} total={boleta.total} />
        </section>
      </div>

      {puedeGestionar && (
        <div className="d-flex flex-column flex-sm-row flex-wrap gap-2 mt-3">
          {siguiente && (
            <Button onClick={() => setAccion("avanzar")}>
              Pasar a {datosEstado(siguiente).etiqueta}
            </Button>
          )}
          {siguiente && (
            <Button variant="outline-danger" onClick={() => setAccion("anular")}>Anular</Button>
          )}
          <Button variant="danger" onClick={() => setAccion("eliminar")}>Eliminar</Button>
        </div>
      )}

      <Link to={rutaBase} className="btn btn-link px-0 mt-3">Volver a órdenes</Link>

      {/* Confirmación antes de cada acción. Un solo Modal: el texto cambia según la acción elegida */}
      <Modal show={modal !== null} onHide={() => setAccion(null)} centered>
        {modal && (
          <>
            <Modal.Header closeButton>
              <Modal.Title>{modal.titulo}</Modal.Title>
            </Modal.Header>
            <Modal.Body>{modal.texto}</Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setAccion(null)} disabled={procesando}>
                Cancelar
              </Button>
              <Button variant={modal.variante} onClick={confirmar} disabled={procesando}>
                {procesando ? "Procesando…" : modal.boton}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </section>
  );
}

export default DetalleOrden;
