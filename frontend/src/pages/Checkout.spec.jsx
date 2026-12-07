import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import Checkout from "./Checkout";
import { productosDePrueba } from "../test/catalogo";
import { respuestaDePrueba } from "../test/tokens";

afterEach(() => {
  vi.restoreAllMocks();
});

// Cemento 5990 x 2 + Pintura 9990 x 1 = 21970
const carritoDePrueba = [
  { codigo: "MC001", cantidad: 2 },
  { codigo: "PT001", cantidad: 1 },
];

const cliente = { id: 3, nombre: "Camila Rojas", correo: "cliente@ferreteria.cl", rol: "CLIENTE" };

const boleta = { id: 41, estado: "RECIBIDA", total: 21970, items: [] };

// Páginas de destino simuladas: muestran lo que Checkout les pasa en el state de la navegación
function Destino({ titulo }) {
  const { state } = useLocation();
  return (
    <p>
      {titulo} {state?.boleta?.id ?? state?.mensaje ?? ""}
    </p>
  );
}

function renderizarCheckout({ carrito = carritoDePrueba, usuario = null, verificando = false, alCompletarCompra = vi.fn() } = {}) {
  render(
    <MemoryRouter initialEntries={["/checkout"]}>
      <Routes>
        <Route
          path="/checkout"
          element={
            <Checkout
              carrito={carrito}
              productos={productosDePrueba}
              usuario={usuario}
              verificando={verificando}
              alCompletarCompra={alCompletarCompra}
            />
          }
        />
        <Route path="/carrito" element={<Destino titulo="Página del carrito" />} />
        <Route path="/compra/exitosa" element={<Destino titulo="Compra exitosa" />} />
        <Route path="/compra/fallida" element={<Destino titulo="Compra fallida:" />} />
      </Routes>
    </MemoryRouter>
  );
  return { alCompletarCompra };
}

async function llenarInvitado({ nombre = "Juan Pérez", correo = "juan@correo.cl", rut = "" } = {}) {
  await userEvent.type(screen.getByLabelText("Nombre completo"), nombre);
  await userEvent.type(screen.getByLabelText("Correo"), correo);
  if (rut) {
    await userEvent.type(screen.getByLabelText("RUT (opcional)"), rut);
  }
}

describe("Checkout", () => {
  it("muestra el resumen del carrito con subtotales y el total referencial", () => {
    renderizarCheckout();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Finalizar compra");
    expect(screen.getByText("Cemento Polpaico gris 25 kg")).toBeInTheDocument();
    expect(screen.getByText("$11.980")).toBeInTheDocument();
    expect(screen.getByText("$21.970")).toBeInTheDocument();
  });

  it("con el carrito vacío redirige al carrito", () => {
    renderizarCheckout({ carrito: [] });

    expect(screen.getByText(/Página del carrito/)).toBeInTheDocument();
  });

  it("mientras se verifica la sesión no muestra el formulario", () => {
    renderizarCheckout({ verificando: true });

    expect(screen.getByText("Verificando sesión…")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Confirmar compra" })).not.toBeInTheDocument();
  });

  it.each(["ADMINISTRADOR", "VENDEDOR"])("a un %s no le permite comprar", (rol) => {
    renderizarCheckout({ usuario: { id: 1, nombre: "Personal", rol } });

    expect(screen.getByText(/como invitado o con una cuenta de cliente/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Confirmar compra" })).not.toBeInTheDocument();
  });

  describe("como invitado", () => {
    it("pide nombre, correo y RUT con autocompletado", () => {
      renderizarCheckout();

      expect(screen.getByLabelText("Nombre completo")).toHaveAttribute("autocomplete", "name");
      expect(screen.getByLabelText("Correo")).toHaveAttribute("autocomplete", "email");
      expect(screen.getByLabelText("RUT (opcional)")).toBeInTheDocument();
    });

    it("valida al salir del campo y el error desaparece al corregirlo", async () => {
      renderizarCheckout();
      const correo = screen.getByLabelText("Correo");

      await userEvent.type(correo, "juan@correo");
      await userEvent.tab();
      expect(correo).toHaveAttribute("aria-invalid", "true");
      expect(screen.getByText(/Formato de correo inválido/)).toBeInTheDocument();

      await userEvent.type(correo, ".cl");
      expect(correo).toHaveAttribute("aria-invalid", "false");
      expect(screen.queryByText(/Formato de correo inválido/)).not.toBeInTheDocument();
    });

    it("no valida un campo que el usuario todavía no ha dejado", async () => {
      renderizarCheckout();

      await userEvent.type(screen.getByLabelText("Correo"), "juan");

      expect(screen.queryByText(/Formato de correo inválido/)).not.toBeInTheDocument();
    });

    it("al confirmar con datos incompletos muestra los errores y no llama a la API", async () => {
      const fetchFalso = vi.spyOn(globalThis, "fetch");
      renderizarCheckout();

      await userEvent.type(screen.getByLabelText("RUT (opcional)"), "12345678-9");
      await userEvent.click(screen.getByRole("button", { name: "Confirmar compra" }));

      expect(screen.getByText("Ingresa tu nombre")).toBeInTheDocument();
      expect(screen.getByText("Ingresa tu correo")).toBeInTheDocument();
      expect(screen.getByText(/RUT inválido/)).toBeInTheDocument();
      expect(fetchFalso).not.toHaveBeenCalled();
    });

    it("compra con éxito: envía códigos y cantidades, avisa a App y va a compra exitosa con la boleta", async () => {
      const fetchFalso = vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(201, boleta));
      const { alCompletarCompra } = renderizarCheckout();

      await llenarInvitado({ rut: "12.345.678-5" });
      await userEvent.click(screen.getByRole("button", { name: "Confirmar compra" }));

      expect(await screen.findByText("Compra exitosa 41")).toBeInTheDocument();
      expect(JSON.parse(fetchFalso.mock.calls[0][1].body)).toEqual({
        comprador: { nombre: "Juan Pérez", correo: "juan@correo.cl", rut: "12345678-5" },
        items: [
          { codigo: "MC001", cantidad: 2 },
          { codigo: "PT001", cantidad: 1 },
        ],
      });
      expect(alCompletarCompra).toHaveBeenCalledTimes(1);
    });

    it("deshabilita el botón mientras se envía la compra", async () => {
      vi.spyOn(globalThis, "fetch").mockReturnValue(new Promise(() => {}));
      renderizarCheckout();

      await llenarInvitado();
      await userEvent.click(screen.getByRole("button", { name: "Confirmar compra" }));

      expect(screen.getByRole("button", { name: "Confirmando compra…" })).toBeDisabled();
    });

    it("si el backend rechaza la compra va a compra fallida con su mensaje y no vacía el carrito", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        respuestaDePrueba(409, { mensaje: "Stock insuficiente para MC001: solicitado 2, disponible 1" })
      );
      const { alCompletarCompra } = renderizarCheckout();

      await llenarInvitado();
      await userEvent.click(screen.getByRole("button", { name: "Confirmar compra" }));

      expect(await screen.findByText(/Compra fallida: Stock insuficiente para MC001/)).toBeInTheDocument();
      expect(alCompletarCompra).not.toHaveBeenCalled();
    });
  });

  describe("como cliente", () => {
    function simularApi(boletaRespuesta = boleta) {
      return vi.spyOn(globalThis, "fetch").mockImplementation(async (ruta) => {
        if (ruta === "/api/v1/usuarios/me") {
          return respuestaDePrueba(200, { nombre: "Camila", apellidos: "Rojas Díaz", correo: "cliente@ferreteria.cl", rut: "11111111-1" });
        }
        return respuestaDePrueba(201, boletaRespuesta);
      });
    }

    it("muestra sus datos de la cuenta, sin campos para editar", async () => {
      simularApi();
      renderizarCheckout({ usuario: cliente });

      expect(await screen.findByText("Camila Rojas Díaz")).toBeInTheDocument();
      expect(screen.getByText("11111111-1")).toBeInTheDocument();
      expect(screen.getByText(/Compras con tu cuenta/)).toBeInTheDocument();
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    });

    it("compra sin enviar comprador: el backend toma los datos del token", async () => {
      const fetchFalso = simularApi();
      renderizarCheckout({ usuario: cliente });

      await screen.findByText("Camila Rojas Díaz");
      await userEvent.click(screen.getByRole("button", { name: "Confirmar compra" }));

      expect(await screen.findByText("Compra exitosa 41")).toBeInTheDocument();
      const compra = fetchFalso.mock.calls.find(([ruta]) => ruta === "/api/v1/boletas");
      expect(JSON.parse(compra[1].body)).not.toHaveProperty("comprador");
    });

    it("si no puede leer la cuenta usa el nombre y correo del token", async () => {
      vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("sin conexión"));
      renderizarCheckout({ usuario: cliente });

      await waitFor(() => expect(screen.getByText("Camila Rojas")).toBeInTheDocument());
      expect(screen.getByText("cliente@ferreteria.cl")).toBeInTheDocument();
    });
  });
});
