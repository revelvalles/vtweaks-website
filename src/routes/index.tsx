import { createFileRoute } from "@tanstack/react-router";
import { Portada } from "@/components/sitio/Portada";

/* Portada de la web nueva (2-dic-2026): una sola pantalla, a petición de Rtevel.
   Las secciones largas (escena de la partida, situaciones, juegos, preguntas) siguen en components/sitio por si se retoman. */
export const Route = createFileRoute("/")({ component: Portada });
