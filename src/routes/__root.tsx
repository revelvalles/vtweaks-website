import { useLanguage, LanguageProvider } from "@/lib/i18n";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
// 2-dic-2026: la web nueva usa una sola hoja. Las anteriores ya no se cargan.
import vtCss from "../vt.css?url";
import legalCss from "../components/vtweaks/legal.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthProvider } from "@/lib/auth";
import { MotionProvider } from "@/components/vtweaks/motion";
import { Marco } from "@/components/sitio/Marco";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/vtweaks/Mascot";
function NotFoundComponent() {
  const { t: tr } = useLanguage();
  return (
    <div className="aur-404">
      <div className="max-w-md text-center">
        <Mascot size={96} />
        <h1>404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{tr("Página no encontrada")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {tr("Esta dirección no existe o cambió. Puedes volver al inicio.")}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {tr("Volver al inicio")}
          </Link>
        </div>
      </div>
    </div>
  );
}
function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const { t: tr } = useLanguage();
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, {
      boundary: "tanstack_root_error_component",
    });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {tr("No pudimos cargar esta página")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {tr("Intenta cargarla de nuevo o vuelve al inicio.")}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {tr("Reintentar")}
          </Button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {tr("Volver al inicio")}
          </a>
        </div>
      </div>
    </div>
  );
}
export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "VTweaks · Beta para Windows",
      },
      {
        name: "description",
        content: "VTweaks apaga lo que Windows deja corriendo mientras juegas. Todo se regresa con un clic. Beta cerrada para Windows 10 y 11.",
      },
      {
        name: "author",
        content: "VTweaks",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
      {
        property: "og:image",
        content: "/seda/compartir.jpg",
      },
      {
        name: "theme-color",
        content: "#050506",
      },
    ],
    links: [
      { rel: "stylesheet", href: vtCss },
      { rel: "stylesheet", href: legalCss },
      {
        rel: "icon",
        href: "/seda/icono-32.png",
        type: "image/png",
      },
      {
        rel: "apple-touch-icon",
        href: "/seda/icono-180.png",
      },
      {
        rel: "preload",
        href: "/fonts/Geist-Variable.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});
function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
        <Scripts />
      </body>
    </html>
  );
}
function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MotionProvider>
          <Marco>
            <Outlet />
          </Marco>
        </MotionProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
