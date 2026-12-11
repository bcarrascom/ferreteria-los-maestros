import { Link } from "react-router-dom";
import { equipo, historia, valores, video } from "../data/nosotros";

// Página institucional. Cada bloque usa la etiqueta HTML que corresponde a su contenido:
// la historia es una lista ordenada (<ol>), cada persona del equipo un <article>,
// los valores una lista de definiciones (<dl>) y el video una <figure> con su <figcaption>.
function Nosotros() {
  return (
    <section className="container py-5" aria-labelledby="titulo-nosotros">
      <h1 id="titulo-nosotros">Nosotros</h1>
      <p className="lead">
        Somos una ferretería familiar de La Serena. Desde hace 22 años abastecemos a maestros,
        constructores y vecinos desde Rengifo 320.
      </p>

      <section className="mt-5" aria-labelledby="titulo-historia">
        <h2 id="titulo-historia">Nuestra historia</h2>
        <ol className="linea-tiempo list-unstyled mt-4">
          {historia.map((hito) => (
            <li key={hito.anio} className="linea-tiempo-hito">
              <span className="linea-tiempo-anio">{hito.anio}</span>
              <h3 className="h5 mb-1">{hito.titulo}</h3>
              <p className="mb-0">{hito.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-5" aria-labelledby="titulo-equipo">
        <h2 id="titulo-equipo">Nuestro equipo</h2>
        <div className="row g-3 mt-1">
          {equipo.map((persona) => (
            <div key={persona.nombre} className="col-12 col-md-4">
              <article className="card h-100">
                <div className="card-body">
                  <h3 className="h5 card-title mb-1">{persona.nombre}</h3>
                  <p className="text-body-secondary small mb-2">{persona.cargo}</p>
                  <p className="card-text mb-0">{persona.descripcion}</p>
                </div>
              </article>
            </div>
          ))}
        </div>
      </section>

      <div className="row g-5 mt-0">
        <section className="col-12 col-lg-5" aria-labelledby="titulo-valores">
          <h2 id="titulo-valores">Nuestros valores</h2>
          <dl className="mt-3">
            {valores.map((valor) => (
              <div key={valor.nombre} className="mb-3">
                <dt>{valor.nombre}</dt>
                <dd className="mb-0">{valor.descripcion}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="col-12 col-lg-7" aria-labelledby="titulo-video">
          <h2 id="titulo-video">Consejo de maestro</h2>
          <figure className="mt-3 mb-0">
            {/* ratio-16x9 de Bootstrap mantiene la proporción del video en cualquier ancho de pantalla */}
            <div className="ratio ratio-16x9">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${video.id}`}
                title={`Video: ${video.titulo}`}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
            <figcaption className="small text-body-secondary mt-2">
              {video.titulo}, por {video.autor}. Antes de tu obra, revisa cómo preparar una buena mezcla.
            </figcaption>
          </figure>
        </section>
      </div>

      <p className="mt-5">
        <Link to="/catalogo" className="btn btn-primary">Ver el catálogo</Link>
      </p>
    </section>
  );
}

export default Nosotros;
