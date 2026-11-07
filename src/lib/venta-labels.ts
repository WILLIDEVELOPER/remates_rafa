export const ESTADO_VENTA_LABELS = {
  disponible: "Disponible",
  reservado: "Reservado",
  vendido: "Vendido",
} as const;

export type EstadoVentaKey = keyof typeof ESTADO_VENTA_LABELS;

export const ESTADO_VENTA_VALUES = Object.keys(ESTADO_VENTA_LABELS) as [
  EstadoVentaKey,
  ...EstadoVentaKey[],
];

export const ESTADOS_VENTA_OPTIONS = (
  Object.entries(ESTADO_VENTA_LABELS) as [EstadoVentaKey, string][]
).map(([value, label]) => ({ value, label }));
