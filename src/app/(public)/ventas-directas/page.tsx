import { Skeleton } from "@heroui/react";
import { Phone } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { breadcrumbJsonLd, JsonLd } from "@/components/seo/json-ld";
import { RemateGridSkeleton } from "@/components/ui/remate-card-skeleton";
import { VentasFilters, VentasResults } from "@/features/ventas";
import { SITE, VENTAS_PATH } from "@/lib/site";

export const metadata: Metadata = {
  title: "Venta directa de inmuebles en Bucaramanga y Santander",
  alternates: { canonical: VENTAS_PATH },
  description:
    "Casas, apartamentos, lotes y locales en venta directa en Bucaramanga, Santander y toda Colombia, sin pasar por remate. Filtra por ubicación, tipo y precio y contáctanos.",
};

export default async function VentasDirectasPage({
  searchParams,
}: PageProps<"/ventas-directas">) {
  const params = await searchParams;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-12 lg:px-8 lg:py-16 xl:px-16">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inicio", path: "/" },
          { name: "Ventas directas", path: VENTAS_PATH },
        ])}
      />

      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">
          Inmuebles en venta directa
        </h1>
        <p className="text-muted">
          Inmuebles que se venden por negociación directa, sin pasar por un remate. Filtra por
          ubicación, tipo de inmueble y precio, y escríbenos para coordinar una visita.
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-sm">
          {SITE.ventasContacts.map((contact) => (
            <li key={contact.number}>
              <a
                href={`tel:+${contact.number}`}
                className="flex items-center gap-1.5 font-medium transition-colors hover:text-muted"
              >
                <Phone className="size-4" />
                <span className="text-muted">{contact.label}:</span> {contact.display}
              </a>
            </li>
          ))}
        </ul>
      </header>

      <Suspense fallback={<Skeleton className="h-40 w-full rounded-2xl" />}>
        <VentasFilters />
      </Suspense>

      <Suspense key={JSON.stringify(params)} fallback={<RemateGridSkeleton />}>
        <VentasResults params={params} />
      </Suspense>
    </div>
  );
}
