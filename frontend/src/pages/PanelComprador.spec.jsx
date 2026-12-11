import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { respuestaDePrueba } from "../test/tokens";
import PanelComprador from "./PanelComprador";

afterEach(() => {
  vi.restoreAllMocks();
});

const cuentaDePrueba = {
  id: 3, rut: "33333333-3", nombre: "Camila", apellidos: "Rojas Díaz", correo: "cliente@ferreteria.cl",
  telefono: null, region: "Coquimbo", comuna: "La Serena", direccion: "Rengifo 100",
};

// Backend falso: /usuarios/me responde la cuenta y /boletas/mias la lista de compras
function simularBackend({ compras = [] } = {}) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (ruta) => {
    if (ruta === "/api/v1/boletas/mias") {
      return respuestaDePrueba(200, compras);
    }
    return respuestaDePrueba(200, cuentaDePrueba);
  });
}

function renderizarCuenta() {
  render(
    <MemoryRouter>
      <PanelComprador usuario={{ id: 3, nombre: "Camila Rojas Díaz", rol: "CLIENTE" }} />
    </MemoryRouter>
  );
}

describe("PanelComprador (Mi cuenta)", () => {
  it("muestra los datos que devuelve /usuarios/me", async () => {
    const fetchFalso = simularBackend();
    renderizarCuenta();

    expect(screen.getByRole("heading", { name: "Hola, Camila Rojas Díaz" })).toBeInTheDocument();
    expect(await screen.findByText("33333333-3")).toBeInTheDocument();
    expect(screen.getByText("Rengifo 100, La Serena, Coquimbo")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();             // sin teléfono
    expect(fetchFalso.mock.calls.map(([ruta]) => ruta)).toContain("/api/v1/usuarios/me");
  });

  it("incluye la sección Mis compras con el historial del cliente", async () => {
    simularBackend({
      compras: [{
        id: 43, fecha: "2026-12-10T16:30:00", estado: "RECIBIDA", total: 5990,
        items: [{ codigo: "MC001", nombre: "Cemento Polpaico gris 25 kg", cantidad: 1 }],
      }],
    });
    renderizarCuenta();

    expect(screen.getByRole("heading", { name: "Mis compras" })).toBeInTheDocument();
    expect(await screen.findByText("Cemento Polpaico gris 25 kg × 1")).toBeInTheDocument();
  });

  it("si no se pueden cargar los datos, avisa", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    renderizarCuenta();

    expect(await screen.findByText("No se pudieron cargar los datos de tu cuenta.")).toBeInTheDocument();
  });
});
