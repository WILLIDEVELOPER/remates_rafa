import { ChartColumn } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@heroui/react";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import {
  AnalyticsBarChart,
  AnalyticsCards,
  fullPeriodLabel,
  PeriodsTable,
  RANGE_NOUN,
  shortPeriodLabel,
  TopPagesTable,
  type BarDatum,
} from "@/features/admin";
import { adminAnalyticsAction } from "@/server/presentation/actions/analytics-actions";

export const metadata: Metadata = { title: "Analítica" };

type SearchParams = Record<string, string | string[] | undefined>;

async function AnalyticsReport({ params }: { params: SearchParams }) {
  const result = await adminAnalyticsAction(params);

  if (!result.ok) {
    return (
      <p role="alert" className="rounded-2xl border border-border p-8 text-center text-sm text-muted">
        No se pudo cargar la analítica: {result.error.message} Recarga la página para intentarlo de nuevo.
      </p>
    );
  }

  const { range, periods, topPages } = result.data;
  const noun = RANGE_NOUN[range];
  const hasActivity = periods.some((period) => period.pageViews > 0 || period.logins > 0 || period.signups > 0);

  if (!hasActivity) {
    return (
      <EmptyState
        icon={ChartColumn}
        title="Aún no hay visitas registradas"
        description="Cuando las personas empiecen a visitar el sitio, aquí verás cuántas entran cada semana y cada mes."
      />
    );
  }

  const toBars = (pick: (period: (typeof periods)[number]) => number): BarDatum[] =>
    periods.map((period, index) => ({
      label: shortPeriodLabel(period.start, range),
      fullLabel: fullPeriodLabel(period.start, range),
      value: pick(period),
      partial: index === periods.length - 1,
    }));

  return (
    <div className="flex flex-col gap-8">
      <AnalyticsCards current={periods[periods.length - 1]} previous={periods[periods.length - 2]} range={range} />

      <section aria-label="Evolución" className="grid gap-4 lg:grid-cols-2">
        <AnalyticsBarChart
          title="Visitantes únicos"
          description={`Personas distintas que entraron cada ${noun.singular}, últimas ${periods.length} ${noun.plural}.`}
          data={toBars((period) => period.uniqueVisitors)}
        />
        <AnalyticsBarChart
          title="Páginas vistas"
          description={`Páginas que se abrieron cada ${noun.singular}, últimas ${periods.length} ${noun.plural}.`}
          data={toBars((period) => period.pageViews)}
        />
      </section>

      <section aria-labelledby="detalle" className="flex flex-col gap-3">
        <h2 id="detalle" className="text-lg font-medium tracking-tight">
          Detalle por {noun.singular}
        </h2>
        <PeriodsTable periods={periods} range={range} />
      </section>

      <section aria-labelledby="paginas" className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="paginas" className="text-lg font-medium tracking-tight">
            Páginas más vistas
          </h2>
          <p className="text-sm text-muted">En las últimas {periods.length} {noun.plural}.</p>
        </div>
        {topPages.length > 0 ? (
          <TopPagesTable pages={topPages} />
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted">
            Todavía no hay páginas vistas en este periodo.
          </p>
        )}
      </section>

      <aside className="rounded-2xl bg-surface-secondary/50 p-5 text-sm text-muted">
        <h2 className="mb-2 font-medium text-foreground">Cómo se cuenta</h2>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          <li><strong className="font-medium text-foreground">Visitantes únicos:</strong> personas distintas (un navegador cuenta como una), sin importar cuántas veces entren.</li>
          <li><strong className="font-medium text-foreground">Visitas:</strong> cada día distinto en que una persona entra. Quien vuelve otro día suma otra visita.</li>
          <li><strong className="font-medium text-foreground">Páginas vistas:</strong> cada página que se abre.</li>
          <li><strong className="font-medium text-foreground">Ingresos y registros:</strong> inicios de sesión y cuentas nuevas de clientes.</li>
          <li>No se cuentan robots, administradores ni recargas seguidas. Las semanas empiezan el lunes y todo se mide en hora de Colombia ({result.data.timezone}).</li>
        </ul>
      </aside>
    </div>
  );
}

export default async function AdminAnalyticsPage({ searchParams }: PageProps<"/admin/analitica">) {
  const params = await searchParams;
  const isMonth = params.rango === "mes";

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">Analítica</h1>
          <p className="text-sm text-muted">Cuánta gente visita el sitio, por semana o por mes.</p>
        </div>
        <nav aria-label="Periodo" className="flex gap-2">
          <LinkButton
            href="/admin/analitica"
            variant={isMonth ? "outline" : "primary"}
            size="sm"
            aria-current={isMonth ? undefined : "page"}
            className="px-4"
          >
            Semana
          </LinkButton>
          <LinkButton
            href="/admin/analitica?rango=mes"
            variant={isMonth ? "primary" : "outline"}
            size="sm"
            aria-current={isMonth ? "page" : undefined}
            className="px-4"
          >
            Mes
          </LinkButton>
        </nav>
      </header>

      <Suspense key={JSON.stringify(params)} fallback={<AnalyticsSkeleton />}>
        <AnalyticsReport params={params} />
      </Suspense>
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div role="status" aria-label="Cargando analítica" className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
      <Skeleton className="h-80 w-full rounded-2xl" />
    </div>
  );
}
