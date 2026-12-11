import { Alert } from "react-bootstrap";
import { Link, Navigate, useLocation } from "react-router-dom";
import InsigniaEstado from "../components/InsigniaEstado";
import TablaItemsBoleta from "../components/TablaItemsBoleta";
import { formatearFecha } from "../utils/boletas";

// Comprobante de la compra. La boleta llega desde Checkout en el state de la navegación
// (navigate("/compra/exitosa", { state: { boleta } })). Todos los precios y el total son los que
// devolvió ms-ventas, no los del carrito.
function CompraExitosa() {
  const { state } = useLocation();
  const boleta = state?.boleta;

  // Sin boleta (alguien escribió la URL a mano) no hay nada que mostrar
  if (!boleta) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="container py-5" aria-labelledby="titulo-compra">
      <h1 id="titulo-compra">¡Compra realizada!</h1>
      <Alert variant="success">
        Tu boleta <strong>N° {boleta.id}</strong> quedó registrada. Retira tu pedido en Rengifo 320, La Serena,
        cuando esté <strong>lista para retiro</strong>, indicando el número de boleta.
      </Alert>

      <div className="row g-4">
        <section className="col-12 col-lg-4" aria-labelledby="titulo-datos-boleta">
          <h2 id="titulo-datos-boleta" className="h5">Datos de la boleta</h2>
          <dl className="row mb-0">
            <dt className="col-5">Número</dt>
            <dd className="col-7">{boleta.id}</dd>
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
            <dt className="col-5">Estado</dt>
            <dd className="col-7"><InsigniaEstado estado={boleta.estado} /></dd>
          </dl>
        </section>

        <section className="col-12 col-lg-8" aria-labelledby="titulo-detalle-boleta">
          <h2 id="titulo-detalle-boleta" className="h5">Detalle</h2>
          <TablaItemsBoleta items={boleta.items} total={boleta.total} />
        </section>
      </div>

      <div className="d-flex flex-column flex-sm-row gap-2 mt-3">
        <Link to="/catalogo" className="btn btn-primary">Seguir comprando</Link>
        {/* Solo las compras con cuenta (usuarioId) aparecen en Mis compras */}
        {boleta.usuarioId != null && (
          <Link to="/cuenta" className="btn btn-outline-primary">Ver mis compras</Link>
        )}
      </div>
    </section>
  );
}

export default CompraExitosa;
