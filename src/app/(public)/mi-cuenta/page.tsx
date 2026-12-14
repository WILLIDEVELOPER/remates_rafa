import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LinkButton } from "@/components/ui/link-button";
import { ChangePasswordForm, LogoutButton } from "@/features/auth";
import { formatDate } from "@/lib/format";
import { isAdminRole } from "@/server/domain/entities/user";
import { getUserSession } from "@/server/presentation/auth/require-user";

export const metadata: Metadata = {
  title: "Mi cuenta",
  robots: { index: false, follow: false },
};

export default async function MiCuentaPage() {
  const session = await getUserSession();
  if (!session) redirect("/ingresar?next=%2Fmi-cuenta");

  const details = [
    { label: "Nombre", value: session.name },
    { label: "Correo electrónico", value: session.email },
    { label: "Cuenta creada el", value: formatDate(session.createdAt) },
  ];

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-8 px-4 py-12 sm:py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-medium tracking-tight">Mi cuenta</h1>
        <p className="text-muted">Tu cuenta es gratuita: no tiene planes ni cobros.</p>
      </header>

      <section aria-labelledby="datos" className="flex flex-col gap-4 rounded-2xl border border-border p-6">
        <h2 id="datos" className="text-lg font-medium tracking-tight">
          Tus datos
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          {details.map((item) => (
            <div key={item.label} className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-xs text-muted">{item.label}</dt>
              <dd className="truncate text-sm font-medium">{item.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-2 pt-2">
          {isAdminRole(session.role) ? (
            <LinkButton href="/admin" variant="outline" className="rounded-full">
              Ir al panel
            </LinkButton>
          ) : null}
          <LogoutButton />
        </div>
      </section>

      <section
        aria-labelledby="cambiar-contrasena"
        className="flex flex-col gap-5 rounded-2xl border border-border p-6"
      >
        <h2 id="cambiar-contrasena" className="text-lg font-medium tracking-tight">
          Cambiar contraseña
        </h2>
        <ChangePasswordForm audience="customer" />
      </section>
    </div>
  );
}
