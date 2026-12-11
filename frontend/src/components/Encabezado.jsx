import { Container, Navbar } from "react-bootstrap";
import { Link } from "react-router-dom";
import Navegacion from "./Navegacion";

// expand="xl": el menú se muestra en línea desde 1200 px. Con Nosotros, Blogs y Contacto son hasta
// 9 elementos y no caben en una tablet: bajo ese ancho se pliega en el botón ☰ (Navbar.Toggle).
function Encabezado({ cantidadCarrito, usuario, alCerrarSesion }) {
  return (
    <Navbar
      as="header"
      role={null}
      expand="xl"
      bg="white"
      data-bs-theme="light"
      className="py-3 border-bottom border-3 border-primary"
    >
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-3">
          <img
            src="/img/logo.jpg"
            alt="Logo de Ferretería Los Maestros"
            width="48"
            height="48"
          />
          <span className="marca-nombre mb-0">Ferretería Los Maestros</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="menu-principal" />

        <Navbar.Collapse id="menu-principal">
          <Navegacion
            cantidadCarrito={cantidadCarrito}
            usuario={usuario}
            alCerrarSesion={alCerrarSesion}
          />
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Encabezado;