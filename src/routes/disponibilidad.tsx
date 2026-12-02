import { createFileRoute, redirect } from "@tanstack/react-router";

/* 2-dic-2026: la web nueva solo tiene Portada, Cuenta y Legal. Esta dirección vieja manda a la portada. */
export const Route = createFileRoute("/disponibilidad")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});
