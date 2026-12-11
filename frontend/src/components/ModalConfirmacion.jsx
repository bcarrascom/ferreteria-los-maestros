import { Button, Modal } from "react-bootstrap";

// Ventana de confirmación antes de una acción que no se puede deshacer (anular, eliminar...).
// Reemplaza a window.confirm: se ve igual al resto del sitio y se puede probar.
// Props: mostrar (abierto o cerrado), titulo, texto, textoBoton, variante (color del botón),
// procesando (deshabilita los botones mientras la API responde), alConfirmar y alCancelar.
function ModalConfirmacion({
  mostrar,
  titulo,
  texto,
  textoBoton,
  variante = "danger",
  procesando = false,
  alConfirmar,
  alCancelar,
}) {
  return (
    <Modal show={mostrar} onHide={alCancelar} centered>
      <Modal.Header closeButton>
        <Modal.Title>{titulo}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{texto}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={alCancelar} disabled={procesando}>
          Cancelar
        </Button>
        <Button variant={variante} onClick={alConfirmar} disabled={procesando}>
          {procesando ? "Procesando…" : textoBoton}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default ModalConfirmacion;
