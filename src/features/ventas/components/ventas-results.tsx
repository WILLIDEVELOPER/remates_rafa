import { SearchX, TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { ListPagination } from "@/components/ui/list-pagination";
import { VentaCard } from "@/components/ui/venta-card";
import { VENTAS_PATH } from "@/lib/site";
import { listVentasAction } from "@/server/presentation/actions/venta-actions";

type SearchParams = Record<string, string | string[] | undefined>;

export async function VentasResults({ params }: { params: SearchParams }) {
  const result = await listVentasAction(params);

  if (!result.ok) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title="No pudimos cargar los inmuebles"
        description="Ocurrió un problema al consultar la información. Inténtalo de nuevo en unos instantes."
        action={
          <LinkButton href={VENTAS_PATH} variant="outline" className="h-10 px-5 font-medium">
            Reintentar
          </LinkButton>
        }
      />
    );
  }

  const { items, total, page, pageSize, totalPages } = result.data;

  if (total === 0) {
    const filtered = Object.values(params).some((value) => value !== undefined && value !== "");

    return (
      <EmptyState
        icon={SearchX}
        title={filtered ? "No encontramos inmuebles con esos filtros" : "Por ahora no hay inmuebles en venta directa"}
        description={
          filtered
            ? "Prueba ampliando el rango de precio, quitando algún filtro o buscando en otro departamento."
            : "Publicamos inmuebles nuevos con frecuencia. Escríbenos y te avisamos cuando salga uno que se ajuste a lo que buscas."
        }
        action={
          filtered ? (
            <LinkButton href={VENTAS_PATH} className="h-10 px-5 font-medium">
              Ver todos los inmuebles
            </LinkButton>
          ) : (
            <LinkButton href="/contacto" className="h-10 px-5 font-medium">
              Hablar con un asesor
            </LinkButton>
          )
        }
      />
    );
  }

  if (items.length === 0) {
    const firstPage = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key !== "pagina" && typeof value === "string") firstPage.set(key, value);
    }
    const query = firstPage.toString();

    return (
      <EmptyState
        icon={SearchX}
        title="Esta página no existe"
        description={`Con estos filtros hay ${total} inmuebles repartidos en ${totalPages} páginas.`}
        action={
          <LinkButton href={query ? `${VENTAS_PATH}?${query}` : VENTAS_PATH} className="h-10 px-5 font-medium">
            Ir a la primera página
          </LinkButton>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <p className="text-sm text-muted" aria-live="polite">
        {total === 1 ? "1 inmueble encontrado" : `${total} inmuebles encontrados`}
        {totalPages > 1 ? ` · Página ${page} de ${totalPages}` : ""}
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((venta, index) => (
          <VentaCard key={venta.id} venta={venta} priority={index < 3} headingLevel="h2" />
        ))}
      </div>
      <ListPagination page={page} totalPages={totalPages} total={total} pageSize={pageSize} itemsLabel="inmuebles" />
    </div>
  );
}
