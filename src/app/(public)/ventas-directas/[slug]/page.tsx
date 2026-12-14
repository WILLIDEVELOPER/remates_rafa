import { ChevronRight, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WhatsappInlineButton } from "@/components/layout/whatsapp-button";
import { breadcrumbJsonLd, JsonLd } from "@/components/seo/json-ld";
import { VentaEstadoChip } from "@/components/ui/venta-estado-chip";
import { RemateGallery, RemateLocation } from "@/features/remates";
import { VentaSpecs } from "@/features/ventas";
import { formatCOP, formatLocation } from "@/lib/format";
import { TIPO_LABELS } from "@/lib/remate-labels";
import { getBaseUrl, SITE, VENTAS_PATH } from "@/lib/site";
import { getVentaBySlugAction } from "@/server/presentation/actions/venta-actions";

async function loadVenta(slug: string) {
  const result = await getVentaBySlugAction(slug);

  if (result.ok) return result.data;
  if (result.error.code === "NOT_FOUND" || result.error.code === "VALIDATION") {
    notFound();
  }
  throw new Error(result.error.message);
}

export async function generateMetadata({
  params,
}: PageProps<"/ventas-directas/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const result = await getVentaBySlugAction(slug);
  if (!result.ok) return { title: "Inmueble no encontrado" };

  const venta = result.data;
  const description =
    `Venta directa: ${TIPO_LABELS[venta.tipoInmueble]} en ${venta.municipio}, ${venta.departamento}. Precio ${formatCOP(venta.precio)}. ${venta.descripcion}`.slice(
      0,
      200,
    );

  return {
    title: venta.nombre,
    description,
    alternates: { canonical: `${VENTAS_PATH}/${venta.slug}` },
    openGraph: {
      title: venta.nombre,
      description,
      type: "website",
      images: venta.imagenPrincipalUrl ? [{ url: venta.imagenPrincipalUrl }] : undefined,
    },
  };
}

const AVAILABILITY = {
  disponible: "https://schema.org/InStock",
  reservado: "https://schema.org/LimitedAvailability",
  vendido: "https://schema.org/SoldOut",
} as const;

export default async function VentaDetailPage({ params }: PageProps<"/ventas-directas/[slug]">) {
  const { slug } = await params;
  const venta = await loadVenta(slug);

  const baseUrl = getBaseUrl().replace(/\/$/, "");
  const url = `${baseUrl}${VENTAS_PATH}/${venta.slug}`;
  const absolute = (src: string) => (src.startsWith("/") ? `${baseUrl}${src}` : src);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: venta.nombre,
    description: venta.descripcion,
    url,
    image: venta.imagenUrls.map(absolute),
    datePosted: venta.createdAt,
    offers: {
      "@type": "Offer",
      price: venta.precio,
      priceCurrency: "COP",
      availability: AVAILABILITY[venta.estado],
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: venta.direccion ?? undefined,
      addressLocality: venta.municipio,
      addressRegion: venta.departamento,
      addressCountry: "CO",
    },
  };

  const whatsappMessage = `Hola, quiero información sobre el inmueble en venta directa "${venta.nombre}": ${url}`;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 py-10 lg:px-8 lg:py-14 xl:px-16">
      <JsonLd data={jsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inicio", path: "/" },
          { name: "Ventas directas", path: VENTAS_PATH },
          { name: venta.nombre, path: `${VENTAS_PATH}/${venta.slug}` },
        ])}
      />

      <div className="flex flex-col gap-6">
        <nav aria-label="Migas de pan" className="flex items-center gap-1.5 text-sm text-muted">
          <Link href={VENTAS_PATH} className="transition-colors hover:text-foreground">
            Ventas directas
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="line-clamp-1 text-foreground">{venta.nombre}</span>
        </nav>

        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <VentaEstadoChip estado={venta.estado} size="md" />
            <span className="text-xs font-medium tracking-wide text-muted uppercase">
              {TIPO_LABELS[venta.tipoInmueble]} · Venta directa
            </span>
          </div>
          <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">{venta.nombre}</h1>
          <p className="flex items-center gap-1.5 text-muted">
            <MapPin className="size-4 shrink-0" />
            {formatLocation([venta.municipio, venta.ciudad, venta.departamento])}
          </p>
        </header>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-12">
          <RemateGallery
            images={venta.imagenUrls}
            nombre={venta.nombre}
            hiddenCount={venta.fotosOcultas}
            unlockNext={`/ventas-directas/${venta.slug}`}
          />
          <VentaSpecs venta={venta} />
          <section aria-labelledby="descripcion" className="flex flex-col gap-4">
            <h2 id="descripcion" className="text-xl font-medium tracking-tight">
              Descripción
            </h2>
            <p className="leading-relaxed whitespace-pre-line text-muted">{venta.descripcion}</p>
          </section>
          <RemateLocation remate={venta} next={`/ventas-directas/${venta.slug}`} />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-col gap-5 rounded-2xl border border-border p-6">
            <dl className="flex flex-col gap-0.5">
              <dt className="text-sm text-muted">Precio de venta</dt>
              <dd className="text-3xl font-semibold tracking-tight">{formatCOP(venta.precio)}</dd>
            </dl>

            <div className="flex flex-col gap-3 border-t border-border pt-5">
              <p className="text-sm font-medium">¿Te interesa este inmueble?</p>
              <WhatsappInlineButton message={whatsappMessage} contacts={SITE.ventasContacts} />
              {SITE.ventasContacts.map((contact) => (
                <a
                  key={contact.number}
                  href={`tel:+${contact.number}`}
                  className="flex h-11 items-center justify-center gap-2 rounded-full border border-border text-sm font-medium transition-colors hover:bg-surface-secondary"
                >
                  <Phone className="size-4" />
                  Llamar al {contact.label.toLowerCase()} · {contact.display}
                </a>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
