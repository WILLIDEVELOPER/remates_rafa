import { Lock } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { accountHref } from "@/lib/account-links";
import { LinkButton } from "./link-button";

interface UnlockPromptProps {
  title: string;
  description: ReactNode;
  /** Ruta a la que se vuelve después de crear la cuenta o iniciar sesión. */
  next: string;
  className?: string;
}

/** Invitación a crear una cuenta gratuita en lugar de un contenido reservado a usuarios con sesión. */
export function UnlockPrompt({ title, description, next, className }: UnlockPromptProps) {
  return (
    <div
      className={`flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-surface-secondary/50 p-6 text-center ${className ?? ""}`}
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-foreground text-background">
        <Lock className="size-4" aria-hidden />
      </span>
      <div className="flex flex-col gap-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted">{description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <LinkButton href={accountHref("registro", next)} className="h-10 rounded-full px-5 font-medium">
          Crear cuenta gratis
        </LinkButton>
        <Link
          href={accountHref("ingresar", next)}
          className="text-sm font-medium underline underline-offset-4"
        >
          Ya tengo cuenta
        </Link>
      </div>
    </div>
  );
}
