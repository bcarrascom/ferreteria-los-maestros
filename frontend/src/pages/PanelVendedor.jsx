import { Link } from "react-router-dom";

function PanelVendedor({ usuario, cantidadProductos }) {
  return (
    <section className="container py-5" aria-labelledby="titulo-vendedor">
      <h1 id="titulo-vendedor">Panel del vendedor</h1>
      <p>Hola, {usuario.nombre}. Desde aquí puedes consultar productos y órdenes.</p>
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <article className="card h-100">
            <div className="card-body">
              <h2 className="h5">Productos</h2>
              <p>{cantidadProductos} productos en el catálogo</p>
              <Link to="/vendedor/productos" className="btn btn-primary">
                Ver productos y stock
              </Link>
            </div>
          </article>
        </div>
        <div className="col-12 col-md-6">
          <article className="card h-100">
            <div className="card-body">
              <h2 className="h5">Órdenes</h2>
              <p>Revisa las compras de la tienda y su estado.</p>
              <Link to="/vendedor/ordenes" className="btn btn-outline-primary">
                Ver órdenes
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default PanelVendedor;
