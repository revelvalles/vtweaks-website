import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { Situaciones } from "@/components/sitio/Situaciones";
import { Regresar } from "@/components/sitio/Regresar";
import { TusJuegos } from "@/components/sitio/TusJuegos";
import { Preguntas } from "@/components/sitio/Preguntas";
import { Cierre } from "@/components/sitio/Cierre";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
afterEach(cleanup);

describe("Situaciones", () => {
  it("lleva los dos títulos y el interruptor del puntero cambia", () => {
    render(<Situaciones />);
    expect(screen.getByRole("heading", { name: "Apuntaste bien y la mira se te pasó." })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Asomaste y tu PC andaba en otra cosa." })).toBeTruthy();
    const puntero = screen.getByRole("switch", { name: "Puntero 1:1" });
    expect(puntero.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(puntero);
    expect(puntero.getAttribute("aria-checked")).toBe("true");
  });
});

describe("Regresar", () => {
  it("dice que todo se regresa y «Deshacer» marca el cambio como regresado", () => {
    render(<Regresar />);
    expect(screen.getByRole("heading", { name: "Y si algo no te gustó, lo regresas con un clic." })).toBeTruthy();
    const botones = screen.getAllByRole("button", { name: /^Deshacer/ });
    fireEvent.click(botones[0]!);
    expect(screen.getAllByText("Regresado").length).toBe(1);
  });
});

describe("TusJuegos", () => {
  it("al elegir otro juego cambia el color de la sección y queda marcado", () => {
    const { container } = render(<TusJuegos />);
    const zona = container.querySelector<HTMLElement>("[data-juego]")!;
    const antes = zona.style.getPropertyValue("--juego");
    const otro = screen.getAllByRole("button", { pressed: false })[0]!;
    otro.focus();
    expect(document.activeElement).toBe(otro);
    fireEvent.click(otro);
    expect(otro.getAttribute("aria-pressed")).toBe("true");
    expect(zona.style.getPropertyValue("--juego")).not.toBe(antes);
  });
});

describe("Preguntas y cierre", () => {
  it("son cinco preguntas y la de FPS no promete nada", () => {
    const { container } = render(<Preguntas />);
    expect(container.querySelectorAll("details").length).toBe(5);
    expect(container.textContent).toContain("no lo prometemos");
  });
  it("el cierre repite el botón de la beta hacia Cuenta", () => {
    render(<Cierre />);
    expect(screen.getByRole("link", { name: "Crear cuenta para la beta" }).getAttribute("href")).toBe("/cuenta");
  });
});
