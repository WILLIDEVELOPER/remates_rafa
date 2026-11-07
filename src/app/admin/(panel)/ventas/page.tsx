import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@heroui/react";
import { ListPagination } from "@/components/ui/list-pagination";
import { VentasTable, VentasToolbar } from "@/features/admin";
import { adminListVentasAction } from "@/server/presentation/actions/venta-actions";

export const metadata: Metadata = { title: "Ventas directas" };

type SearchParams = Record<string, string | string[] | undefined>;

/** Sin parámetro `activo` se listan solo los activos; "all" lista todos. */
function withVisibilityDefault(params: SearchParams): SearchParams {
  const { activo, ...rest } = params;
  if (activo === "all") return rest;
  return { ...rest, activo: activo === "false" ? "false" : "true" };
}

async function VentasList({ params }: { params: SearchParams }) {
  const result = await adminListVentasAction(withVisibilityDefault(params));

  if (!result.ok) {
    return (
      <p className="rounded-2xl border border-border p-8 text-center text-sm text-muted">
        No se pudo cargar la lista: {result.error.message}
      </p>
    );
  }

  const { items, total, page, pageSize, totalPages } = result.data;

  return (
    <div className="flex flex-col gap-6">
      <VentasTable ventas={items} />
      <ListPagination
        page={page}
        totalPages={totalPages}
        total={total}
        pageSize={pageSize}
        itemsLabel="inmuebles"
      />
    </div>
  );
}

export default async function AdminVentasPage({ searchParams }: PageProps<"/admin/ventas">) {
  const params = await searchParams;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">Ventas directas</h1>
        <p className="text-sm text-muted">
          Crea, edita y elimina los inmuebles en venta directa. Es una zona aparte de los remates.
        </p>
      </header>

      <Suspense fallback={<Skeleton className="h-52 w-full rounded-2xl" />}>
        <VentasToolbar />
      </Suspense>

      <Suspense key={JSON.stringify(params)} fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <VentasList params={params} />
      </Suspense>
    </div>
  );
}
