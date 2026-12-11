import { useEffect, useState } from "react";
import { Alert } from "react-bootstrap";
import { Link } from "react-router-dom";
import { listarBoletas } from "../api/boletas";
import InsigniaEstado from "../components/InsigniaEstado";
import TarjetaIndicador from "../components/TarjetaIndicador";
import { ESTADOS_BOLETA } from "../utils/boletas";
import { formatearPrecio } from "../utils/precio";
import { productosCriticos, resumenOrdenes } from "../utils/reporte";

// Cuántos productos críticos se listan; el resto se resume en "y N más"
const MAXIMO_CRITICOS = 8;

const accesos = [
  { ruta: "/admin/usuarios", titulo: "Usuarios", texto: "Crea cuentas y asigna roles." },
  { ruta: "/admin/productos", titulo: "Productos", texto: "Precios, stock y fichas." },
  { ruta: "/admin/categorias", titulo: "Categorías", texto: "Organiza el catálogo." },
  { ruta: "/admin/ordenes", titulo: "Órdenes", texto: "Revisa compras y cambia su estado." },
];

// Dashboard del administrador. Junta datos de dos microservicios:
// los productos (ms-catalogo) llegan por props desde App, que ya los tiene cargados,
// y las órdenes (ms-ventas) se piden aquí. Los números se calculan en utils/reporte.js.
function PanelAdministrador({ productos }) {
  const [boletas, setBoletas] = useState([]);
  const [cargandoOrdenes, setCargandoOrdenes] = useState(true);
  const [errorOrdenes, setErrorOrdenes] = useState("");

  useEffect(() => {
    let vigente = true;
    listarBoletas()
      .then((lista) => vigente && setBoletas(lista))
      .catch((errorApi) => vigente && setErrorOrdenes(errorApi.mensaje ?? "No se pudieron cargar las órdenes."))
      .finally(() => vigente && setCargandoOrdenes(false));
    return () => {
      vigente = false;
    };
  }, []);

  const criticos = productosCriticos(productos);
  const ordenes = resumenOrdenes(boletas);
  const ordenesDisponibles = !cargandoOrdenes && !errorOrdenes;

  return (
    <section className="container py-5" aria-labelledby="titulo-admin">
      <h1 id="titulo-admin">Panel de administración</h1>
      <p>Resumen de la tienda y accesos a cada sección.</p>

      <nav aria-label="Secciones de administración" className="row g-3 mb-5">
        {accesos.map((acceso) => (
          <div key={acceso.ruta} className="col-12 col-sm-6 col-lg-3">
            <Link to={acceso.ruta} className="card h-100 text-decoration-none acceso-admin">
              <span className="card-body">
                <span className="d-block h5 mb-1">{acceso.titulo}</span>
                <span className="d-block small text-body-secondary">{acceso.texto}</span>
              </span>
            </Link>
          </div>
        ))}
      </nav>

      <section aria-labelledby="titulo-resumen">
        <h2 id="titulo-resumen" className="h4">Resumen</h2>
        {errorOrdenes && <Alert variant="danger" role="alert">{errorOrdenes}</Alert>}
        <div className="row g-3 mt-1">
          <div className="col-12 col-sm-6 col-lg-3">
            <TarjetaIndicador titulo="Productos en catálogo" valor={productos.length} />
          </div>
          <div className="col-12 col-sm-6 col-lg-3">
            <TarjetaIndicador
              titulo="Stock crítico"
              valor={criticos.length}
              detalle="Stock igual o menor al mínimo"
              variante={criticos.length > 0 ? "danger" : undefined}
            />
          </div>
          <div className="col-12 col-sm-6 col-lg-3">
            <TarjetaIndicador titulo="Órdenes" valor={ordenesDisponibles ? ordenes.cantidad : "…"} />
          </div>
          <div className="col-12 col-sm-6 col-lg-3">
            <TarjetaIndicador
              titulo="Total vendido"
              valor={ordenesDisponibles ? formatearPrecio(ordenes.totalVendido) : "…"}
              detalle="Sin contar órdenes anuladas"
            />
          </div>
        </div>
      </section>

      <div className="row g-5 mt-0">
        <section className="col-12 col-lg-5" aria-labelledby="titulo-por-estado">
          <h2 id="titulo-por-estado" className="h4">Órdenes por estado</h2>
          {cargandoOrdenes && <p>Cargando órdenes…</p>}
          {ordenesDisponibles && (
            <table className="table align-middle">
              <thead>
                <tr>
                  <th scope="col">Estado</th>
                  <th scope="col" className="text-end">Órdenes</th>
                </tr>
              </thead>
              <tbody>
                {Object.keys(ESTADOS_BOLETA).map((estado) => (
                  <tr key={estado}>
                    <td><InsigniaEstado estado={estado} /></td>
                    <td className="text-end">{ordenes.porEstado[estado]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <Link to="/admin/ordenes">Ver todas las órdenes</Link>
        </section>

        <section className="col-12 col-lg-7" aria-labelledby="titulo-criticos">
          <h2 id="titulo-criticos" className="h4">Productos con stock crítico</h2>
          {criticos.length === 0 ? (
            <p>Todos los productos están sobre su stock mínimo.</p>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-striped align-middle">
                  <thead>
                    <tr>
                      <th scope="col">Producto</th>
                      <th scope="col" className="text-end">Stock</th>
                      <th scope="col" className="text-end">Mínimo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {criticos.slice(0, MAXIMO_CRITICOS).map((producto) => (
                      <tr key={producto.codigo}>
                        <td>
                          {producto.nombre_producto}
                          <span className="d-block small text-body-secondary">{producto.codigo}</span>
                        </td>
                        <td className="text-end text-danger fw-bold">{producto.stock}</td>
                        <td className="text-end">{producto.stock_minimo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {criticos.length > MAXIMO_CRITICOS && (
                <p className="small">y {criticos.length - MAXIMO_CRITICOS} productos más.</p>
              )}
            </>
          )}
          <Link to="/admin/productos">Administrar productos</Link>
        </section>
      </div>
    </section>
  );
}

export default PanelAdministrador;
