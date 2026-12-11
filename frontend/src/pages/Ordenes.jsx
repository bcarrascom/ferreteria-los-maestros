import { useEffect, useState } from "react";
import { Alert, Form } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";
import { listarBoletas } from "../api/boletas";
import InsigniaEstado from "../components/InsigniaEstado";
import { ESTADOS_BOLETA, formatearFecha } from "../utils/boletas";
import { formatearPrecio } from "../utils/precio";

// Lista de órdenes (boletas de ms-ventas) para ADMINISTRADOR y VENDEDOR.
// El filtro se resuelve en el backend: GET /api/v1/boletas?estado=RECIBIDA.
// Las boletas llegan ordenadas de la más nueva a la más antigua.
// rutaBase ("/admin/ordenes" o "/vendedor/ordenes") arma el enlace al detalle de cada orden.
function Ordenes({ rutaBase }) {
  // Aviso que deja DetalleOrden al eliminar una orden (navigate con state)
  const aviso = useLocation().state?.aviso;
  const [estado, setEstado] = useState("");      // "" = todos los estados
  const [boletas, setBoletas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Se vuelve a pedir la lista cada vez que cambia el filtro
  useEffect(() => {
    let vigente = true;      // si cambia el filtro antes de que responda, se ignora la respuesta vieja
    listarBoletas({ estado })
      .then((lista) => {
        if (vigente) {
          setBoletas(lista);
          setError("");
        }
      })
      .catch((errorApi) => vigente && setError(errorApi.mensaje ?? "No se pudieron cargar las órdenes."))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [estado]);

  function cambiarFiltro(evento) {
    setCargando(true);
    setEstado(evento.target.value);
  }

  function contenido() {
    if (cargando) {
      return <p>Cargando órdenes…</p>;
    }
    if (error) {
      return <Alert variant="danger" role="alert">{error}</Alert>;
    }
    if (boletas.length === 0) {
      return (
        <p>
          {estado
            ? `No hay órdenes en estado "${ESTADOS_BOLETA[estado].etiqueta}".`
            : "Todavía no hay órdenes."}
        </p>
      );
    }
    return (
      <div className="table-responsive">
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th scope="col">N°</th>
              <th scope="col">Fecha</th>
              <th scope="col">Cliente</th>
              <th scope="col" className="text-end">Total</th>
              <th scope="col">Estado</th>
              <th scope="col">Acción</th>
            </tr>
          </thead>
          <tbody>
            {boletas.map((boleta) => (
              <tr key={boleta.id}>
                <td>{boleta.id}</td>
                <td>{formatearFecha(boleta.fecha)}</td>
                <td>
                  {boleta.nombreCliente}
                  <span className="d-block small text-body-secondary text-break">{boleta.correoCliente}</span>
                </td>
                <td className="text-end">{formatearPrecio(boleta.total)}</td>
                <td><InsigniaEstado estado={boleta.estado} /></td>
                <td>
                  <Link to={`${rutaBase}/${boleta.id}`} className="btn btn-sm btn-outline-primary">
                    {/* El lector de pantalla lee "Ver detalle de la orden 42"; en pantalla solo se ve "Ver detalle" */}
                    Ver detalle{" "}<span className="visually-hidden">de la orden {boleta.id}</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <section className="container py-5" aria-labelledby="titulo-ordenes">
      <h1 id="titulo-ordenes">Órdenes</h1>
      <p>Compras hechas en la tienda, de la más reciente a la más antigua.</p>
      {aviso && <Alert variant="success">{aviso}</Alert>}

      <Form.Group className="mb-4 col-12 col-sm-6 col-lg-3" controlId="filtro-estado">
        <Form.Label>Filtrar por estado</Form.Label>
        <Form.Select value={estado} onChange={cambiarFiltro}>
          <option value="">Todos los estados</option>
          {Object.entries(ESTADOS_BOLETA).map(([valor, { etiqueta }]) => (
            <option key={valor} value={valor}>{etiqueta}</option>
          ))}
        </Form.Select>
      </Form.Group>

      {contenido()}
    </section>
  );
}

export default Ordenes;
