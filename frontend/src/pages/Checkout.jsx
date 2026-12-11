import { useEffect, useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { comprar } from "../api/boletas";
import { obtenerMiCuenta } from "../api/usuarios";
import CampoFormulario from "../components/CampoFormulario";
import { MAXIMO_COMPRADOR, prepararComprador, validarCampoComprador, validarComprador } from "../utils/comprador";
import { formatearPrecio } from "../utils/precio";
import { buscarProductoPorCodigo } from "../utils/productos";

// Solo compran los invitados y los clientes: ms-ventas responde 403 a ADMINISTRADOR y VENDEDOR.
const ROLES_SIN_COMPRA = ["ADMINISTRADOR", "VENDEDOR"];

const compradorInicial = { nombre: "", correo: "", rut: "" };

function Campo(props) {
  return <CampoFormulario idFormulario="checkout" {...props} />;
}

// alCompletarCompra: lo entrega App para vaciar el carrito y recargar el catálogo (el stock cambió).
function Checkout({ carrito, productos, usuario, verificando = false, alCompletarCompra }) {
  const navigate = useNavigate();
  const esCliente = usuario?.rol === "CLIENTE";

  const [datos, setDatos] = useState(compradorInicial);
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});
  const [cuenta, setCuenta] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // El CLIENTE ve sus datos tal como están en ms-usuarios. Si la llamada falla, se usan los del token.
  // "vigente" evita guardar la respuesta si el componente ya se desmontó.
  useEffect(() => {
    if (!esCliente) {
      return;
    }
    let vigente = true;
    obtenerMiCuenta()
      .then((datosCuenta) => vigente && setCuenta(datosCuenta))
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [esCliente]);

  if (verificando) {
    return <p className="container py-5">Verificando sesión…</p>;
  }

  if (ROLES_SIN_COMPRA.includes(usuario?.rol)) {
    return (
      <section className="container py-5" aria-labelledby="titulo-checkout">
        <h1 id="titulo-checkout">Finalizar compra</h1>
        <Alert variant="info">
          Las compras se hacen como invitado o con una cuenta de cliente. Tu cuenta es de personal de la ferretería.
        </Alert>
        <Link to="/catalogo">Volver al catálogo</Link>
      </section>
    );
  }

  // Sin productos no hay nada que pagar. Mientras se envía no se redirige: al terminar la compra
  // el carrito queda vacío justo antes de ir a /compra/exitosa.
  if (carrito.length === 0 && !enviando) {
    return <Navigate to="/carrito" replace />;
  }

  // Solo los productos que siguen en el catálogo. Los precios son referenciales.
  const lineas = carrito
    .map((item) => ({ ...item, producto: buscarProductoPorCodigo(item.codigo, productos) }))
    .filter((linea) => linea.producto);
  const totalReferencial = lineas.reduce(
    (suma, linea) => suma + linea.producto.precio_venta_clp * linea.cantidad,
    0
  );

  // Validación en tiempo real: un campo se revisa al salir de él y, desde ahí, en cada tecla
  function cambiar(evento) {
    const { name, value } = evento.target;
    setDatos({ ...datos, [name]: value });
    if (tocados[name]) {
      setErrores({ ...errores, [name]: validarCampoComprador(name, value) });
    }
  }

  function salir(evento) {
    const { name, value } = evento.target;
    setTocados({ ...tocados, [name]: true });
    setErrores({ ...errores, [name]: validarCampoComprador(name, value) });
  }

  async function confirmar(evento) {
    evento.preventDefault();

    if (!esCliente) {
      const encontrados = validarComprador(datos);
      setErrores(encontrados);
      setTocados({ nombre: true, correo: true, rut: true });
      if (Object.keys(encontrados).length > 0) {
        return;
      }
    }

    // Deshabilita el botón: un segundo clic no puede generar una segunda boleta
    setEnviando(true);

    try {
      const boleta = await comprar({
        comprador: esCliente ? undefined : prepararComprador(datos),
        items: lineas.map(({ codigo, cantidad }) => ({ codigo, cantidad })),
      });
      alCompletarCompra();
      navigate("/compra/exitosa", { state: { boleta } });
    } catch (errorApi) {
      // El carrito no se vacía: el cliente puede ajustarlo y reintentar
      setEnviando(false);
      navigate("/compra/fallida", {
        state: { mensaje: errorApi.mensaje ?? "No se pudo conectar con el servidor. Intenta de nuevo." },
      });
    }
  }

  const propiedades = { datos, errores, alCambiar: cambiar, alSalir: salir, maxLength: MAXIMO_COMPRADOR };

  return (
    <section className="container py-5" aria-labelledby="titulo-checkout">
      <h1 id="titulo-checkout" className="mb-4">Finalizar compra</h1>

      <div className="row g-4">
        <section className="col-12 col-lg-5 order-lg-2" aria-labelledby="titulo-resumen">
          <h2 id="titulo-resumen" className="h5">Resumen del pedido</h2>
          <div className="table-responsive">
            <table className="table table-sm align-middle">
              <thead>
                <tr>
                  <th scope="col">Producto</th>
                  <th scope="col" className="text-end">Cantidad</th>
                  <th scope="col" className="text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {lineas.map((linea) => (
                  <tr key={linea.codigo}>
                    <td>{linea.producto.nombre_producto}</td>
                    <td className="text-end">{linea.cantidad}</td>
                    <td className="text-end">
                      {formatearPrecio(linea.producto.precio_venta_clp * linea.cantidad)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan="2">Total referencial</th>
                  <td className="text-end fw-bold">{formatearPrecio(totalReferencial)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="small text-body-secondary">
            El total definitivo lo calcula la ferretería con los precios vigentes al confirmar.
          </p>
        </section>

        <section className="col-12 col-lg-7 order-lg-1" aria-labelledby="titulo-datos">
          <h2 id="titulo-datos" className="h5">Tus datos</h2>

          <Form onSubmit={confirmar} noValidate className="row g-3">
            {esCliente ? (
              <div className="col-12">
                <Alert variant="light" className="border">Compras con tu cuenta: la boleta quedará en Mis compras.</Alert>
                <dl className="row mb-0">
                  <dt className="col-sm-3">Nombre</dt>
                  <dd className="col-sm-9">{cuenta ? `${cuenta.nombre} ${cuenta.apellidos}` : usuario.nombre}</dd>
                  <dt className="col-sm-3">Correo</dt>
                  <dd className="col-sm-9">{cuenta?.correo ?? usuario.correo}</dd>
                  {cuenta?.rut && (
                    <>
                      <dt className="col-sm-3">RUT</dt>
                      <dd className="col-sm-9">{cuenta.rut}</dd>
                    </>
                  )}
                </dl>
              </div>
            ) : (
              <>
                <p className="col-12 mb-0">
                  Compras como invitado. ¿Tienes cuenta? <Link to="/acceso">Inicia sesión</Link> para ver tus compras después.
                </p>
                <Campo nombre="nombre" etiqueta="Nombre completo" autoComplete="name" {...propiedades} />
                <Campo
                  nombre="correo"
                  etiqueta="Correo"
                  tipo="email"
                  autoComplete="email"
                  ayuda="La boleta queda registrada con este correo, por ejemplo nombre@correo.cl"
                  className="col-12 col-md-7"
                  {...propiedades}
                />
                <Campo
                  nombre="rut"
                  etiqueta="RUT (opcional)"
                  ayuda="Con guion, por ejemplo 12345678-5"
                  className="col-12 col-md-5"
                  {...propiedades}
                />
              </>
            )}

            <div className="col-12 d-flex flex-column flex-sm-row gap-2">
              <Button type="submit" disabled={enviando}>
                {enviando ? "Confirmando compra…" : "Confirmar compra"}
              </Button>
              <Link to="/carrito" className="btn btn-outline-secondary">Volver al carrito</Link>
            </div>
          </Form>
        </section>
      </div>
    </section>
  );
}

export default Checkout;
