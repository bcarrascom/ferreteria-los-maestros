// Tarjeta con un número del reporte (por ejemplo, "Productos en catálogo: 85").
// Props: titulo, valor (lo que se destaca), detalle (texto chico opcional) y variante
// ("danger" pinta el valor en rojo, para llamar la atención cuando hay algo que revisar).
function TarjetaIndicador({ titulo, valor, detalle, variante }) {
  return (
    <article className="card h-100">
      <div className="card-body">
        <h2 className="h6 text-body-secondary mb-2">{titulo}</h2>
        <p className={`display-6 fw-bold mb-1 ${variante === "danger" ? "text-danger" : ""}`}>{valor}</p>
        {detalle && <p className="small text-body-secondary mb-0">{detalle}</p>}
      </div>
    </article>
  );
}

export default TarjetaIndicador;
