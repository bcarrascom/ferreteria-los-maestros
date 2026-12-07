import { Badge } from "react-bootstrap";
import { datosEstado } from "../utils/boletas";

// Estado de una boleta con su color. La usan Compra exitosa, Órdenes, Detalle de orden y Mis compras.
// text="dark" en los colores claros (warning, info) para que el texto tenga contraste suficiente.
function InsigniaEstado({ estado }) {
  const { etiqueta, color } = datosEstado(estado);
  const textoOscuro = color === "warning" || color === "info";

  return (
    <Badge bg={color} text={textoOscuro ? "dark" : undefined}>
      {etiqueta}
    </Badge>
  );
}

export default InsigniaEstado;
