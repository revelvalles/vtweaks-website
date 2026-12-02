import type { ReactNode } from "react";

/* Marco de cristal para enseñar la app: una captura real o una pieza de demostración. */
export function VentanaApp({ src, alt, className = "", children }: { src?: string; alt?: string; className?: string; children?: ReactNode }) {
  return (
    <div className={`vt-ventana ${className}`}>
      {src ? <img src={src} alt={alt ?? ""} width="1440" height="940" /> : children}
    </div>
  );
}
