import { Link } from "react-router-dom";

function PanelAdministrador({ cantidadProductos }) {
  return (
    <section className="container py-5" aria-labelledby="titulo-admin">
      <h1 id="titulo-admin">Panel de administración</h1>
      <p>Desde aquí puedes revisar las secciones de administración de la ferretería.</p>
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6">
          <article className="card h-100">
            <div className="card-body">
              <h2 className="h5">Usuarios</h2>
              <p>Crea cuentas, asigna roles y elimina usuarios.</p>
              <Link to="/admin/usuarios" className="btn btn-primary">
                Gestionar usuarios y roles
              </Link>
            </div>
          </article>
        </div>
        <div className="col-12 col-md-6">
          <article className="card h-100">
            <div className="card-body">
              <h2 className="h5">Productos</h2>
              <p>{cantidadProductos} productos en el catálogo</p>
              <Link to="/admin/productos" className="btn btn-outline-primary">
                Administrar productos
              </Link>
            </div>
          </article>
        </div>
        <div className="col-12 col-md-6">
          <article className="card h-100">
            <div className="card-body">
              <h2 className="h5">Categorías</h2>
              <p>Crea, edita y elimina las categorías del catálogo.</p>
              <Link to="/admin/categorias" className="btn btn-outline-primary">
                Administrar categorías
              </Link>
            </div>
          </article>
        </div>
        <div className="col-12 col-md-6">
          <article className="card h-100">
            <div className="card-body">
              <h2 className="h5">Órdenes</h2>
              <p>Revisa las compras de la tienda y su estado.</p>
              <Link to="/admin/ordenes" className="btn btn-outline-primary">
                Ver órdenes
              </Link>
            </div>
          </article>
        </div>
      </div>
      <h2 className="h5">Otras vistas sugeridas en el Anexo</h2>
      <p>Reportes y perfil forman parte del mapa administrativo propuesto.</p>
    </section>
  );
}

export default PanelAdministrador;