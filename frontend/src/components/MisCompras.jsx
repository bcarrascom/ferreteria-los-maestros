import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { misCompras } from "../api/boletas";
import InsigniaEstado from "./InsigniaEstado";
import { formatearFecha } from "../utils/boletas";
import { formatearPrecio } from "../utils/precio";

// Historial de compras del CLIENTE con sesión (GET /api/v1/boletas/mias).
// El backend filtra por el id del token: el cliente no puede ver compras de otra persona.
// Las compras como invitado no aparecen, porque no quedan asociadas a una cuenta.
function MisCompras() {
  const [boletas, setBoletas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    misCompras()
      .then((lista) => vigente && setBoletas(lista))
      .catch((errorApi) => vigente && setError(errorApi.mensaje ?? "No se pudieron cargar tus compras."))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, []);

  function contenido() {
    if (cargando) {
      return <p>Cargando tus compras…</p>;
    }
    if (error) {
      return <p className="text-danger">{error}</p>;
    }
    if (boletas.length === 0) {
      return (
        <p>
          Todavía no tienes compras con tu cuenta. <Link to="/catalogo">Explora el catálogo</Link>.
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
              <th scope="col">Productos</th>
              <th scope="col" className="text-end">Total</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {boletas.map((boleta) => (
              <tr key={boleta.id}>
                <td>{boleta.id}</td>
                <td>{formatearFecha(boleta.fecha)}</td>
                <td>
                  <ul className="list-unstyled mb-0 small">
                    {boleta.items.map((item) => (
                      <li key={item.codigo}>{item.nombre} × {item.cantidad}</li>
                    ))}
                  </ul>
                </td>
                <td className="text-end">{formatearPrecio(boleta.total)}</td>
                <td><InsigniaEstado estado={boleta.estado} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <section aria-labelledby="titulo-mis-compras" className="mb-4">
      <h2 id="titulo-mis-compras" className="h5">Mis compras</h2>
      {contenido()}
      <p className="small text-body-secondary">
        Retira tus pedidos en Rengifo 320, La Serena, cuando estén en estado "Lista para retiro".
      </p>
    </section>
  );
}

export default MisCompras;
