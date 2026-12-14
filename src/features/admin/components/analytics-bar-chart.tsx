"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatCount } from "../utils/analytics-format";

export interface BarDatum {
  /** Etiqueta corta del eje. */
  label: string;
  /** Etiqueta completa para el tooltip y los lectores de pantalla. */
  fullLabel: string;
  value: number;
  /** El periodo sigue en curso: se dibuja más tenue y se avisa en el tooltip. */
  partial?: boolean;
}

interface AnalyticsBarChartProps {
  title: string;
  description: string;
  data: BarDatum[];
}

/** Techo "redondo" del eje (1, 2, 5 × 10^n) para que las líneas guía caigan en números limpios. */
function niceMax(value: number): number {
  if (value <= 0) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const normalized = value / magnitude;
  const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return Math.max(4, step * magnitude);
}

/**
 * Columnas de una sola medida por periodo, con un solo eje desde cero. Una medida por gráfico (no
 * se mezclan escalas). La tabla de abajo trae las mismas cifras para quien no pueda usar el gráfico.
 */
export function AnalyticsBarChart({ title, description, data }: AnalyticsBarChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(0, ...data.map((item) => item.value)));
  const ticks = [max, max / 2, 0];
  const lastIndex = data.length - 1;

  return (
    <figure className="flex flex-col gap-4 rounded-2xl border border-border p-5">
      <figcaption className="flex flex-col gap-0.5">
        <span className="text-base font-medium tracking-tight">{title}</span>
        <span className="text-xs text-muted">{description}</span>
      </figcaption>

      <div className="flex gap-3">
        <div aria-hidden className="flex h-44 flex-col justify-between text-right text-[11px] leading-none text-muted tabular-nums">
          {ticks.map((tick) => (
            <span key={tick}>{formatCount(Math.round(tick))}</span>
          ))}
        </div>

        <div className="relative flex-1">
          {/* Líneas guía discretas: solo horizontales. */}
          <div aria-hidden className="absolute inset-x-0 top-0 flex h-44 flex-col justify-between">
            <div className="border-t border-border/60" />
            <div className="border-t border-border/60" />
            <div className="border-t border-border" />
          </div>

          <ul role="list" className="relative flex h-44 items-end" onMouseLeave={() => setActive(null)}>
            {data.map((item, index) => {
              const height = (item.value / max) * 100;
              const isLast = index === lastIndex;

              return (
                <li
                  key={item.fullLabel}
                  tabIndex={0}
                  aria-label={`${item.fullLabel}: ${formatCount(item.value)}${item.partial ? " (en curso)" : ""}`}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                  // El área sensible es toda la columna, mucho más grande que la barra.
                  className="relative flex h-full flex-1 flex-col items-center justify-end outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {isLast && item.value > 0 ? (
                    <span className="mb-1 text-[11px] font-medium text-foreground tabular-nums">
                      {formatCount(item.value)}
                    </span>
                  ) : null}
                  <span
                    aria-hidden
                    style={{ height: `${height}%` }}
                    className={cn(
                      "w-full max-w-6 rounded-t-[4px] bg-[#2a78d6] transition-opacity dark:bg-[#3987e5]",
                      item.value === 0 && "hidden",
                      item.partial && "opacity-55",
                      active !== null && active !== index && "opacity-40",
                    )}
                  />
                </li>
              );
            })}
          </ul>

          <div aria-hidden className="mt-2 flex">
            {data.map((item, index) => (
              <span
                key={item.fullLabel}
                // En pantallas angostas se muestra una etiqueta de cada dos para que no se pisen.
                className={cn(
                  "flex-1 text-center text-[11px] text-muted",
                  index % 2 !== lastIndex % 2 && "hidden sm:block",
                )}
              >
                {item.label}
              </span>
            ))}
          </div>

          {active !== null ? (
            <div
              role="status"
              style={{ left: `${((active + 0.5) / data.length) * 100}%` }}
              className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-lg"
            >
              <p className="whitespace-nowrap text-muted">
                {data[active].fullLabel}
                {data[active].partial ? " · en curso" : ""}
              </p>
              <p className="text-sm font-semibold tabular-nums">{formatCount(data[active].value)}</p>
            </div>
          ) : null}
        </div>
      </div>
    </figure>
  );
}
