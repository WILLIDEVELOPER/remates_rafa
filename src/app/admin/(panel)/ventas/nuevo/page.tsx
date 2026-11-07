import type { Metadata } from "next";
import { VentaForm } from "@/features/admin";

export const metadata: Metadata = { title: "Nuevo inmueble en venta" };

export default function NuevaVentaPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">Nuevo inmueble en venta directa</h1>
        <p className="text-sm text-muted">Completa la información y sube al menos una imagen.</p>
      </header>
      <VentaForm />
    </div>
  );
}
