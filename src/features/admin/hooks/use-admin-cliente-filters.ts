"use client";

import { useMemo } from "react";
import { useUrlParams } from "@/lib/hooks/use-url-params";

const FILTER_PARAMS = ["q", "rol", "estado"] as const;

/** Filtros de la libreta de clientes, guardados en la URL. */
export function useAdminClienteFilters() {
  const { searchParams, update, clear } = useUrlParams();

  const values = useMemo(
    () => ({
      q: searchParams.get("q") ?? "",
      // Sin parámetro = solo clientes.
      rol: searchParams.get("rol") ?? undefined,
      estado: searchParams.get("estado") ?? undefined,
      orden: searchParams.get("orden") ?? undefined,
    }),
    [searchParams],
  );

  const activeCount = useMemo(
    () => FILTER_PARAMS.filter((param) => searchParams.get(param)).length,
    [searchParams],
  );

  return { values, activeCount, update, clear };
}
