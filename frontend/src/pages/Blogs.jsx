import { Link } from "react-router-dom";
import { blogs } from "../data/blogs";
import { formatearFechaCorta } from "../utils/fecha";

// Lista de artículos del blog: una tarjeta por artículo, cada una en su propio <article>.
// En pantallas chicas las tarjetas van una bajo otra; desde md, dos por fila (grilla de Bootstrap).
function Blogs() {
  return (
    <section className="container py-5" aria-labelledby="titulo-blogs">
      <h1 id="titulo-blogs">Blog del maestro</h1>
      <p className="lead">Consejos prácticos para tus trabajos, escritos por quienes te atienden en la tienda.</p>

      <div className="row g-4 mt-1">
        {blogs.map((blog) => (
          <div key={blog.slug} className="col-12 col-md-6">
            <article className="card h-100">
              <img src={blog.imagen} alt={blog.altImagen} className="card-img-top imagen-blog" />
              <div className="card-body d-flex flex-column">
                <h2 className="h5 card-title">{blog.titulo}</h2>
                <p className="small text-body-secondary mb-2">
                  <time dateTime={blog.fecha}>{formatearFechaCorta(blog.fecha)}</time> · {blog.autor}
                </p>
                <p className="card-text">{blog.resumen}</p>
                <Link to={`/blogs/${blog.slug}`} className="btn btn-outline-primary mt-auto align-self-start">
                  Leer artículo{" "}<span className="visually-hidden">{blog.titulo}</span>
                </Link>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Blogs;
