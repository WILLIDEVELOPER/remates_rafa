import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VentaForm } from "@/features/admin";
import { getVentaByIdAction } from "@/server/presentation/actions/venta-actions";

export const metadata: Metadata = { title: "Editar inmueble en venta" };

export default async function EditarVentaPage({ params }: PageProps<"/admin/ventas/[id]/editar">) {
  const { id } = await params;
  const result = await getVentaByIdAction(id);

  if (!result.ok) {
    if (result.error.code === "NOT_FOUND" || result.error.code === "VALIDATION") notFound();
    throw new Error(result.error.message);
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">Editar inmueble en venta</h1>
        <p className="text-sm text-muted">{result.data.nombre}</p>
      </header>
      <VentaForm venta={result.data} />
    </div>
  );
}
