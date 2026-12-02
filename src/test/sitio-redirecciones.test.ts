import { isRedirect } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { Route as planes } from "@/routes/planes";
import { Route as juegos } from "@/routes/juegos";
import { Route as ayuda } from "@/routes/ayuda";
import { Route as guias } from "@/routes/guias";
import { Route as comoFunciona } from "@/routes/como-funciona";
import { Route as disponibilidad } from "@/routes/disponibilidad";

// La web nueva solo tiene Portada, Cuenta y Legal: las direcciones viejas mandan a la portada.
describe("direcciones viejas", () => {
  it.each([
    ["/planes", planes],
    ["/juegos", juegos],
    ["/ayuda", ayuda],
    ["/guias", guias],
    ["/como-funciona", comoFunciona],
    ["/disponibilidad", disponibilidad],
  ])("%s manda a la portada", (_ruta, route) => {
    const antes = (route.options as { beforeLoad?: (ctx: unknown) => unknown }).beforeLoad;
    expect(typeof antes).toBe("function");
    let lanzado: unknown;
    try {
      antes!({});
    } catch (e) {
      lanzado = e;
    }
    expect(isRedirect(lanzado)).toBe(true);
    expect((lanzado as { options: { to: string } }).options.to).toBe("/");
  });
});
