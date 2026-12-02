import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { Marco } from "@/components/sitio/Marco";
import { Portada } from "@/components/sitio/Portada";
import { EscenaPartida } from "@/components/sitio/EscenaPartida";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => vi.fn(),
  useRouterState: () => "/",
}));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ account: null, recovery: false }) }));
afterEach(cleanup);

describe("Marco", () => {
  it("enseña solo entrar y pedir la beta", () => {
    render(<Marco>contenido</Marco>);
    const nav = screen.getByRole("navigation", { name: "Principal" });
    for (const name of ["Iniciar sesión", "Quiero la beta"]) expect(nav.textContent).toContain(name);
    for (const name of ["Planes", "La app", "Preguntas"]) expect(screen.queryByText(name)).toBeNull();
    expect(screen.getByRole("link", { name: "Quiero la beta" }).getAttribute("href")).toBe("/cuenta");
  });
});

describe("Portada", () => {
  it("pregunta «¿Estás listo?», dice que la beta es cerrada y lleva a Cuenta", () => {
    const { container } = render(<Portada />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("¿Estás listo?");
    expect(container.textContent).toContain("Beta cerrada");
    expect(container.textContent).toContain("Windows 10 y 11");
    // La entrada: primero el logo solo al centro, luego sube y aparece la pregunta.
    const logo = container.querySelector<HTMLElement>("img.vt-logo-entra")!;
    expect(logo).not.toBeNull();
    expect(logo.style.getPropertyValue("--vt-baja")).toMatch(/^-?\d+(\.\d+)?px$/);
    expect(screen.getByRole("heading", { level: 1 }).className).toContain("vt-tras-logo");
    expect(
      screen.getByRole("link", { name: "Crear cuenta para la beta" }).getAttribute("href"),
    ).toBe("/cuenta");
  });
});

describe("EscenaPartida", () => {
  const avisos = [
    "Reinicia tu equipo para terminar de instalar las actualizaciones",
    "Grabación de fondo activada",
  ];
  it("muestra los dos avisos y los quita al prender «Con VTweaks»", () => {
    render(<EscenaPartida />);
    for (const texto of avisos) expect(screen.getByText(texto)).toBeTruthy();
    const interruptor = screen.getByRole("switch", { name: "Con VTweaks" });
    expect(interruptor.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(interruptor);
    expect(interruptor.getAttribute("aria-checked")).toBe("true");
    for (const texto of avisos)
      expect(screen.getByText(texto).closest("[aria-hidden='true']")).not.toBeNull();
  });
  it("el interruptor sigue funcionando con movimiento reducido", () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {} }));
    render(<EscenaPartida />);
    const interruptor = screen.getByRole("switch", { name: "Con VTweaks" });
    fireEvent.click(interruptor);
    expect(interruptor.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(interruptor);
    expect(interruptor.getAttribute("aria-checked")).toBe("false");
    vi.unstubAllGlobals();
  });
});
