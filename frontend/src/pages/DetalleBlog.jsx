import { Link, useParams } from "react-router-dom";
import { buscarBlog } from "../data/blogs";
import { formatearFechaCorta } from "../utils/fecha";

// Artículo completo. El slug sale de la URL (/blogs/:slug) con useParams.
// productos: el catálogo que App ya cargó, para enlazar los productos que se usan en el trabajo.
function DetalleBlog({ productos = [] }) {
  const { slug } = useParams();
  const blog = buscarBlog(slug);

  if (!blog) {
    return (
      <section className="container py-5" aria-labelledby="titulo-blog">
        <h1 id="titulo-blog">Artículo no encontrado</h1>
        <p>El artículo que buscas no existe o cambió de dirección.</p>
        <Link to="/blogs" className="btn btn-primary">Ver todos los artículos</Link>
      </section>
    );
  }

  // Solo se muestran los productos que existen en el catálogo cargado
  const relacionados = productos.filter((producto) => blog.productos.includes(producto.codigo));

  return (
    <article className="container py-5" aria-labelledby="titulo-blog">
      <header>
        <p className="mb-2"><Link to="/blogs">← Volver al blog</Link></p>
        <h1 id="titulo-blog">{blog.titulo}</h1>
        <p className="text-body-secondary">
          <time dateTime={blog.fecha}>{formatearFechaCorta(blog.fecha)}</time> · {blog.autor}
        </p>
      </header>

      <div className="row g-5">
        <div className="col-12 col-lg-8">
          <figure className="mb-4">
            <img src={blog.imagen} alt={blog.altImagen} className="img-fluid imagen-blog-detalle" />
          </figure>

          {blog.introduccion.map((parrafo) => (
            <p key={parrafo}>{parrafo}</p>
          ))}

          <section aria-labelledby="titulo-pasos" className="mt-4">
            <h2 id="titulo-pasos" className="h4">Paso a paso</h2>
            <ol>
              {blog.pasos.map((paso) => (
                <li key={paso} className="mb-2">{paso}</li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="titulo-consejos" className="mt-4">
            <h2 id="titulo-consejos" className="h4">Consejos de maestro</h2>
            <ul>
              {blog.consejos.map((consejo) => (
                <li key={consejo} className="mb-2">{consejo}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* <aside>: contenido relacionado con el artículo, pero que no es parte del texto */}
        <aside className="col-12 col-lg-4" aria-labelledby="titulo-relacionados">
          <h2 id="titulo-relacionados" className="h5">Productos para este trabajo</h2>
          {relacionados.length > 0 ? (
            <ul className="list-unstyled d-grid gap-2">
              {relacionados.map((producto) => (
                <li key={producto.codigo}>
                  <Link to={`/catalogo/${producto.codigo}`}>{producto.nombre_producto}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>Revisa nuestro <Link to="/catalogo">catálogo</Link>.</p>
          )}
        </aside>
      </div>
    </article>
  );
}

export default DetalleBlog;
