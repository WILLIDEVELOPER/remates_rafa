import type { ReactNode } from "react";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
  /** Enlace alternativo bajo el formulario (p. ej. "¿No tienes cuenta?"). */
  footer?: ReactNode;
}

/** Contenedor centrado de las pantallas de acceso de clientes. */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-12 sm:py-16 lg:py-20">
      <header className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-medium tracking-tight">{title}</h1>
        <p className="text-muted">{description}</p>
      </header>
      {children}
      {footer ? <p className="mt-6 text-center text-sm text-muted">{footer}</p> : null}
    </div>
  );
}
