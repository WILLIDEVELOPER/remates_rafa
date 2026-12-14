import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/layout/auth-card";
import { RegisterForm } from "@/features/auth";
import { getUserSession } from "@/server/presentation/auth/require-user";
import { safeRedirect } from "@/server/presentation/validators/auth-schema";

export const metadata: Metadata = {
  title: "Crear cuenta gratis",
  robots: { index: false, follow: false },
};

export default async function RegistroPage({ searchParams }: PageProps<"/registro">) {
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;

  if (await getUserSession()) redirect(safeRedirect(nextPath));

  const loginHref = nextPath ? `/ingresar?next=${encodeURIComponent(nextPath)}` : "/ingresar";

  return (
    <AuthCard
      title="Crea tu cuenta gratis"
      description="Sin costo ni compromiso. Úsala para ver la información completa de cada remate."
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link href={loginHref} className="font-medium text-foreground underline underline-offset-2">
            Inicia sesión
          </Link>
        </>
      }
    >
      <RegisterForm next={nextPath} />
    </AuthCard>
  );
}
