// src/api/boletas.spec.jsx
import { accessDePrueba, refreshDePrueba, respuestaDePrueba } from "../test/tokens";
import { guardarTokens } from "../utils/sesion";
import {
  cambiarEstado,
  comprar,
  eliminarBoleta,
  listarBoletas,
  misCompras,
  obtenerBoleta,
} from "./boletas";

afterEach(() => {
  vi.restoreAllMocks();
});

const boleta = {
  id: 7,
  fecha: "2026-12-06T10:15:30",
  usuarioId: null,
  nombreCliente: "Juan Pérez",
  correoCliente: "juan@correo.cl",
  rutCliente: "12345678-5",
  estado: "RECIBIDA",
  total: 25980,
  items: [{ codigo: "MC001", nombre: "Martillo", precioUnitario: 12990, cantidad: 2, subtotal: 25980 }],
};

const comprador = { nombre: "Juan Pérez", correo: "juan@correo.cl", rut: "12345678-5" };

describe("llamadas a /api/v1/boletas", () => {
  it("comprar como invitado envía comprador e items, sin token", async () => {
    const fetchFalso = vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(201, boleta));

    const respuesta = await comprar({ comprador, items: [{ codigo: "MC001", cantidad: 2 }] });

    const [ruta, opciones] = fetchFalso.mock.calls[0];
    expect(ruta).toBe("/api/v1/boletas");
    expect(opciones.method).toBe("POST");
    expect(opciones.headers.Authorization).toBeUndefined();
    expect(JSON.parse(opciones.body)).toEqual({ items: [{ codigo: "MC001", cantidad: 2 }], comprador });
    expect(respuesta).toEqual(boleta);
  });

  it("comprar nunca envía precios aunque el carrito traiga otros campos", async () => {
    const fetchFalso = vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(201, boleta));

    await comprar({ items: [{ codigo: "MC001", cantidad: 2, precio_venta_clp: 1, total: 2 }] });

    expect(JSON.parse(fetchFalso.mock.calls[0][1].body)).toEqual({ items: [{ codigo: "MC001", cantidad: 2 }] });
  });

  it("comprar con sesión de CLIENTE manda el token y omite el comprador", async () => {
    guardarTokens({ accessToken: accessDePrueba(), refreshToken: refreshDePrueba() });
    const fetchFalso = vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(201, boleta));

    await comprar({ items: [{ codigo: "MC001", cantidad: 1 }] });

    const [, opciones] = fetchFalso.mock.calls[0];
    expect(opciones.headers.Authorization).toMatch(/^Bearer /);
    expect(JSON.parse(opciones.body)).not.toHaveProperty("comprador");
  });

  it("el 409 de stock insuficiente llega como ErrorApi con el mensaje del backend", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaDePrueba(409, { mensaje: "Stock insuficiente para MC001: solicitado 5, disponible 3" })
    );

    await expect(comprar({ comprador, items: [{ codigo: "MC001", cantidad: 5 }] })).rejects.toMatchObject({
      status: 409,
      mensaje: "Stock insuficiente para MC001: solicitado 5, disponible 3",
    });
  });

  it("listarBoletas sin filtro pide todas y con estado agrega ?estado=", async () => {
    const fetchFalso = vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(200, [boleta]));

    expect(await listarBoletas()).toEqual([boleta]);
    await listarBoletas({ estado: "EN_PREPARACION" });

    expect(fetchFalso.mock.calls[0][0]).toBe("/api/v1/boletas");
    expect(fetchFalso.mock.calls[1][0]).toBe("/api/v1/boletas?estado=EN_PREPARACION");
  });

  it("obtenerBoleta y misCompras usan sus rutas", async () => {
    const fetchFalso = vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(200, boleta));

    await obtenerBoleta(7);
    await misCompras();

    expect(fetchFalso.mock.calls[0][0]).toBe("/api/v1/boletas/7");
    expect(fetchFalso.mock.calls[1][0]).toBe("/api/v1/boletas/mias");
  });

  it("cambiarEstado hace PATCH con el estado nuevo", async () => {
    const fetchFalso = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaDePrueba(200, { ...boleta, estado: "EN_PREPARACION" }));

    const respuesta = await cambiarEstado(7, "EN_PREPARACION");

    const [ruta, opciones] = fetchFalso.mock.calls[0];
    expect(ruta).toBe("/api/v1/boletas/7/estado");
    expect(opciones.method).toBe("PATCH");
    expect(JSON.parse(opciones.body)).toEqual({ estado: "EN_PREPARACION" });
    expect(respuesta.estado).toBe("EN_PREPARACION");
  });

  it("eliminarBoleta hace DELETE y el 204 devuelve null", async () => {
    const fetchFalso = vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaDePrueba(204));

    expect(await eliminarBoleta(7)).toBeNull();
    expect(fetchFalso.mock.calls[0][1].method).toBe("DELETE");
  });
});
