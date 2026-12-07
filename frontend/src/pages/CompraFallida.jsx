import { Alert } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";

// Llega desde Checkout cuando ms-ventas rechaza la compra (por ejemplo, el 409 de stock insuficiente).
// El motivo viene en el state de la navegación; el carrito no se vació, así que se puede reintentar.
function CompraFallida() {
  const { state } = useLocation();
  const motivo = state?.mensaje ?? "No pudimos completar tu compra.";

  return (
    <section className="container py-5" aria-labelledby="titulo-compra-fallida">
      <h1 id="titulo-compra-fallida">No se pudo completar la compra</h1>
      <Alert variant="danger" role="alert">
        {motivo}
      </Alert>
      <p>Tu carrito sigue intacto: puedes ajustar las cantidades y volver a intentarlo.</p>

      <div className="d-flex flex-column flex-sm-row gap-2">
        <Link to="/carrito" className="btn btn-primary">Volver al carrito</Link>
        <Link to="/checkout" className="btn btn-outline-primary">Reintentar</Link>
      </div>
    </section>
  );
}

export default CompraFallida;
