import { Users } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@heroui/react";
import { EmptyState } from "@/components/ui/empty-state";
import { ListPagination } from "@/components/ui/list-pagination";
import { ClientesTable, ClientesToolbar } from "@/features/admin";
import { adminListUsersAction } from "@/server/presentation/actions/user-actions";
import { getAdminSession } from "@/server/presentation/auth/require-admin";

export const metadata: Metadata = { title: "Clientes" };

type SearchParams = Record<string, string | string[] | undefined>;

async function ClientesList({ params }: { params: SearchParams }) {
  const [result, session] = await Promise.all([adminListUsersAction(params), getAdminSession()]);

  if (!result.ok) {
    return (
      <p role="alert" className="rounded-2xl border border-border p-8 text-center text-sm text-muted">
        No se pudo cargar la lista: {result.error.message} Recarga la página para intentarlo de nuevo.
      </p>
    );
  }

  const { items, total, page, pageSize, totalPages } = result.data;
  const hasFilters = ["q", "rol", "estado"].some((key) => params[key]);

  if (total === 0 && !hasFilters) {
    return (
      <EmptyState
        icon={Users}
        title="Aún no hay clientes registrados"
        description="Cuando alguien cree su cuenta gratuita en el sitio aparecerá aquí, con su fecha de registro y su último ingreso."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ClientesTable users={items} currentUserId={session?.userId ?? ""} />
      <ListPagination
        page={page}
        totalPages={totalPages}
        total={total}
        pageSize={pageSize}
        itemsLabel="usuarios"
      />
    </div>
  );
}

export default async function AdminClientesPage({ searchParams }: PageProps<"/admin/clientes">) {
  const params = await searchParams;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">Clientes</h1>
        <p className="text-sm text-muted">
          Personas que crearon su cuenta gratuita: cuándo se registraron y cuándo ingresaron por última vez.
        </p>
      </header>

      <Suspense fallback={<Skeleton className="h-40 w-full rounded-2xl" />}>
        <ClientesToolbar />
      </Suspense>

      <Suspense key={JSON.stringify(params)} fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <ClientesList params={params} />
      </Suspense>
    </div>
  );
}
