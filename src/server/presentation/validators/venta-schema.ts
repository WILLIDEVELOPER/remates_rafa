import { z } from "zod";
import { MAX_IMAGENES, MIN_IMAGENES, TIPOS_INMUEBLE } from "../../domain/entities/remate.ts";
import { ESTADOS_VENTA } from "../../domain/entities/venta.ts";
import type { ListVentasInput } from "../../application/dtos/venta-dto.ts";
import {
  csvEnum,
  emptyToUndefined,
  firstValue,
  imageRefSchema,
  MAX_AREA,
  MAX_PRECIO,
  optionalNumber,
  optionalText,
} from "./remate-schema.ts";

// ---------------------------------------------------------------------------
// Formulario de venta directa (crear / editar)
// ---------------------------------------------------------------------------

export const ventaFormSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(5, "El nombre debe tener al menos 5 caracteres.")
    .max(200, "El nombre no puede superar 200 caracteres."),
  descripcion: z
    .string()
    .trim()
    .min(20, "La descripción debe tener al menos 20 caracteres.")
    .max(10_000, "La descripción es demasiado larga."),
  departamento: z.string().trim().min(1, "Selecciona un departamento.").max(80),
  ciudad: z.string().trim().min(1, "Selecciona una ciudad.").max(120),
  municipio: z.string().trim().min(1, "Selecciona un municipio.").max(120),
  direccion: z
    .string()
    .trim()
    .max(255, "La dirección no puede superar 255 caracteres.")
    .nullish(),
  tipoInmueble: z.enum(TIPOS_INMUEBLE, "Selecciona un tipo de inmueble."),
  precio: z
    .number("Ingresa un precio válido.")
    .positive("El precio debe ser mayor a cero.")
    .max(MAX_PRECIO, "El precio es demasiado alto."),
  area: z
    .number("Ingresa un área válida.")
    .positive("El área debe ser mayor a cero.")
    .max(MAX_AREA, "El área es demasiado grande.")
    .nullish(),
  habitaciones: z.number().int("Debe ser un entero.").min(0).max(100).nullish(),
  banos: z.number().int("Debe ser un entero.").min(0).max(100).nullish(),
  estado: z.enum(ESTADOS_VENTA).optional(),
  imagenes: z
    .array(imageRefSchema)
    .min(MIN_IMAGENES, "Sube al menos una imagen.")
    .max(MAX_IMAGENES, `Máximo ${MAX_IMAGENES} imágenes.`),
  slug: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .min(3, "El slug debe tener al menos 3 caracteres.")
      .max(160)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa solo minúsculas, números y guiones.")
      .optional(),
  ),
});

export const createVentaSchema = ventaFormSchema;

export const updateVentaSchema = ventaFormSchema.partial().extend({
  id: z.uuid("Identificador de inmueble inválido."),
  activo: z.boolean().optional(),
});

export const ventaIdSchema = z.uuid("Identificador de inmueble inválido.");

export const ventaSlugSchema = z.string().trim().min(1).max(160);

// ---------------------------------------------------------------------------
// Filtros del listado (se leen de la URL: un valor inválido se ignora)
// ---------------------------------------------------------------------------

export const listVentasParamsSchema = z
  .object({
    q: optionalText,
    departamento: optionalText,
    ciudad: optionalText,
    municipio: optionalText,
    tipo: csvEnum(TIPOS_INMUEBLE),
    estado: csvEnum(ESTADOS_VENTA),
    min: optionalNumber(MAX_PRECIO),
    max: optionalNumber(MAX_PRECIO),
    orden: z
      .preprocess(firstValue, z.enum(["recientes", "precio_asc", "precio_desc"]).optional())
      .catch(undefined),
    pagina: z
      .preprocess(
        (value) => {
          const raw = firstValue(value);
          return raw === undefined ? undefined : Number(raw);
        },
        z.number().int().min(1).max(10_000).optional(),
      )
      .catch(undefined),
    activo: z.preprocess(firstValue, z.enum(["true", "false"]).optional()).catch(undefined),
  })
  .transform(
    (params): ListVentasInput => ({
      search: params.q,
      departamento: params.departamento,
      ciudad: params.ciudad,
      municipio: params.municipio,
      tipos: params.tipo,
      estados: params.estado,
      precioMin: params.min,
      precioMax: params.max,
      sort: params.orden,
      page: params.pagina,
      activo: params.activo === undefined ? undefined : params.activo === "true",
    }),
  );
