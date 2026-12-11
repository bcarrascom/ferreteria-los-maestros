import { formatearPrecio } from "../utils/precio";

// Tabla con los productos de una boleta y su total. La usan el comprobante (CompraExitosa)
// y el detalle de una orden. Los precios son los que guardó ms-ventas al momento de la compra.
function TablaItemsBoleta({ items, total }) {
  return (
    <div className="table-responsive">
      <table className="table align-middle">
        <thead>
          <tr>
            <th scope="col">Producto</th>
            <th scope="col" className="text-end">Precio unitario</th>
            <th scope="col" className="text-end">Cantidad</th>
            <th scope="col" className="text-end">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.codigo}>
              <td>
                {item.nombre}
                <span className="d-block small text-body-secondary">{item.codigo}</span>
              </td>
              <td className="text-end">{formatearPrecio(item.precioUnitario)}</td>
              <td className="text-end">{item.cantidad}</td>
              <td className="text-end">{formatearPrecio(item.subtotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan="3">Total</th>
            <td className="text-end fw-bold">{formatearPrecio(total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export default TablaItemsBoleta;
