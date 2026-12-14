"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Avisa al servidor de cada página que ve el visitante, solo con la ruta (sin querystring, sin
 * datos personales). Es opcional y silencioso: si falla, la navegación no se entera.
 * El servidor decide qué cuenta (descarta robots, administradores y rutas no medibles).
 */
export function PageViewTracker() {
  const pathname = usePathname();
  const lastTracked = useRef<string | null>(null);

  useEffect(() => {
    if (lastTracked.current === pathname) return;
    lastTracked.current = pathname;

    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      // Sobrevive a la navegación si el visitante cambia de página enseguida.
      keepalive: true,
    }).catch(() => undefined);
  }, [pathname]);

  return null;
}
