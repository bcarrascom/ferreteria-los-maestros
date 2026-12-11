// "2026-11-20" → "20 de noviembre de 2026"
// Se arma la fecha con año, mes y día por separado: new Date("2026-11-20") la tomaría como
// medianoche en UTC, y en Chile (UTC-3) mostraría el día anterior.
export function formatearFechaCorta(fecha) {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return new Date(anio, mes - 1, dia).toLocaleDateString("es-CL", { dateStyle: "long" });
}
