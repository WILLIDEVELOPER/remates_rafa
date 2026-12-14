"use client";

import { Button } from "@heroui/react";
import { RotateCcw } from "lucide-react";
import { DebouncedTextField, FilterSelect } from "@/components/ui/filter-fields";
import { useAdminClienteFilters } from "../hooks/use-admin-cliente-filters";

const ROLE_OPTIONS = [
  { value: "administradores", label: "Administradores" },
  { value: "todos", label: "Todos" },
] as const;

const STATUS_OPTIONS = [
  { value: "activo", label: "Activos" },
  { value: "suspendido", label: "Suspendidos" },
] as const;

const SORT_OPTIONS = [
  { value: "ultimo_ingreso", label: "Último ingreso" },
  { value: "nombre", label: "Nombre (A-Z)" },
] as const;

export function ClientesToolbar() {
  const { values, activeCount, update, clear } = useAdminClienteFilters();

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-md">
          <DebouncedTextField
            label="Buscar"
            placeholder="Nombre o correo"
            value={values.q}
            onCommit={(q) => update({ q })}
            withSearchIcon
          />
        </div>
        {activeCount > 0 ? (
          <Button variant="ghost" size="sm" onPress={clear} className="self-start rounded-full sm:self-auto">
            <RotateCcw className="size-3.5" />
            Limpiar ({activeCount})
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <FilterSelect
          label="Mostrar"
          placeholder="Clientes"
          value={values.rol}
          options={ROLE_OPTIONS}
          onChange={(rol) => update({ rol })}
        />
        <FilterSelect
          label="Estado"
          placeholder="Todos"
          value={values.estado}
          options={STATUS_OPTIONS}
          onChange={(estado) => update({ estado })}
        />
        <FilterSelect
          label="Ordenar por"
          placeholder="Más recientes"
          value={values.orden}
          options={SORT_OPTIONS}
          onChange={(orden) => update({ orden })}
        />
      </div>
    </div>
  );
}
