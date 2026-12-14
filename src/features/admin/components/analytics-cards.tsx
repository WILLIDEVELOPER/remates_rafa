import { Card } from "@heroui/react";
import { Eye, Footprints, LogIn, UserPlus, Users } from "lucide-react";
import type { AnalyticsRange, PeriodMetrics } from "@/server/domain/entities/analytics-report";
import { formatCount, RANGE_NOUN } from "../utils/analytics-format";

const METRICS = [
  { key: "visits", label: "Visitas", icon: Footprints },
  { key: "uniqueVisitors", label: "Visitantes únicos", icon: Users },
  { key: "pageViews", label: "Páginas vistas", icon: Eye },
  { key: "logins", label: "Ingresos", icon: LogIn },
  { key: "signups", label: "Registros", icon: UserPlus },
] as const satisfies readonly { key: keyof PeriodMetrics; label: string; icon: unknown }[];

interface AnalyticsCardsProps {
  current: PeriodMetrics;
  previous: PeriodMetrics | undefined;
  range: AnalyticsRange;
}

/** Cifras del periodo en curso junto a las del anterior (completo), sin porcentajes engañosos. */
export function AnalyticsCards({ current, previous, range }: AnalyticsCardsProps) {
  const noun = RANGE_NOUN[range];

  return (
    <section aria-label={`${noun.current} (en curso)`} className="flex flex-col gap-3">
      <p className="text-sm text-muted">
        {noun.current} (en curso) y {noun.previousLower}, para comparar.
      </p>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
        {METRICS.map(({ key, label, icon: Icon }) => (
          <Card key={key} className="gap-3 rounded-2xl border border-border p-5 shadow-none">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm text-muted">{label}</span>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-secondary">
                <Icon className="size-4" aria-hidden />
              </span>
            </div>
            <div>
              <p className="text-3xl font-semibold tracking-tight tabular-nums">{formatCount(current[key] as number)}</p>
              <p className="text-xs text-muted">
                {noun.previous}: {previous ? formatCount(previous[key] as number) : "—"}
              </p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
