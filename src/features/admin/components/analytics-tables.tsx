import type { AnalyticsRange, PeriodMetrics, TopPage } from "@/server/domain/entities/analytics-report";
import { cn } from "@/lib/utils";
import { formatCount, fullPeriodLabel } from "../utils/analytics-format";

const TH = "px-4 py-3 text-xs font-medium whitespace-nowrap text-muted";
const TD = "px-4 py-3 text-sm tabular-nums whitespace-nowrap";

/** Cifras de cada periodo (el más reciente primero): la versión en tabla del gráfico. */
export function PeriodsTable({ periods, range }: { periods: PeriodMetrics[]; range: AnalyticsRange }) {
  const rows = [...periods].reverse();

  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full min-w-[640px] text-left">
        <caption className="sr-only">Cifras por {range === "week" ? "semana" : "mes"}</caption>
        <thead className="border-b border-border bg-surface-secondary/50">
          <tr>
            <th scope="col" className={TH}>{range === "week" ? "Semana" : "Mes"}</th>
            <th scope="col" className={cn(TH, "text-right")}>Visitas</th>
            <th scope="col" className={cn(TH, "text-right")}>Visitantes únicos</th>
            <th scope="col" className={cn(TH, "text-right")}>Páginas vistas</th>
            <th scope="col" className={cn(TH, "text-right")}>Ingresos</th>
            <th scope="col" className={cn(TH, "text-right")}>Registros</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((period, index) => (
            <tr key={period.start}>
              <th scope="row" className="px-4 py-3 text-sm font-medium whitespace-nowrap">
                {fullPeriodLabel(period.start, range)}
                {index === 0 ? <span className="ml-2 text-xs font-normal text-muted">en curso</span> : null}
              </th>
              <td className={cn(TD, "text-right")}>{formatCount(period.visits)}</td>
              <td className={cn(TD, "text-right")}>{formatCount(period.uniqueVisitors)}</td>
              <td className={cn(TD, "text-right")}>{formatCount(period.pageViews)}</td>
              <td className={cn(TD, "text-right")}>{formatCount(period.logins)}</td>
              <td className={cn(TD, "text-right")}>{formatCount(period.signups)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Páginas más vistas, en barras de una sola tonalidad ordenadas de mayor a menor. */
export function TopPagesTable({ pages }: { pages: TopPage[] }) {
  const max = Math.max(1, ...pages.map((page) => page.pageViews));

  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full min-w-[520px] text-left">
        <caption className="sr-only">Páginas más vistas</caption>
        <thead className="border-b border-border bg-surface-secondary/50">
          <tr>
            <th scope="col" className={TH}>Página</th>
            <th scope="col" className={cn(TH, "w-1/3")}>Páginas vistas</th>
            <th scope="col" className={cn(TH, "text-right")}>Visitantes únicos</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {pages.map((page) => (
            <tr key={page.path}>
              <th scope="row" className="max-w-72 truncate px-4 py-3 text-sm font-medium">{page.path}</th>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span aria-hidden className="h-2 flex-1 overflow-hidden rounded-full bg-surface-secondary">
                    <span
                      className="block h-full rounded-full bg-[#2a78d6] dark:bg-[#3987e5]"
                      style={{ width: `${(page.pageViews / max) * 100}%` }}
                    />
                  </span>
                  <span className="w-12 text-right text-sm tabular-nums">{formatCount(page.pageViews)}</span>
                </div>
              </td>
              <td className={cn(TD, "text-right")}>{formatCount(page.uniqueVisitors)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
