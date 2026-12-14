import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/layout/auth-card";
import { LoginForm } from "@/features/auth";
import { getUserSession } from "@/server/presentation/auth/require-user";
import { safeRedirect } from "@/server/presentation/validators/auth-schema";

export const metadata: Metadata = {
  title: "Ingresar",
  robots: { index: false, follow: false },
};

export default async function IngresarPage({ searchParams }: PageProps<"/ingresar">) {
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;

  if (await getUserSession()) redirect(safeRedirect(nextPath));

  const registerHref = nextPath ? `/registro?next=${encodeURIComponent(nextPath)}` : "/registro";

  return (
    <AuthCard
      title="Ingresa a tu cuenta"
      description="Accede para ver toda la información de los remates."
      footer={
        <>
          ¿Aún no tienes cuenta?{" "}
          <Link href={registerHref} className="font-medium text-foreground underline underline-offset-2">
            Crea una gratis
          </Link>
        </>
      }
    >
      <LoginForm audience="customer" next={nextPath} />
    </AuthCard>
  );
}
