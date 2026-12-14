import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  customType,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { EVENT_TYPES } from "../../domain/entities/analytics-event.ts";
import { SERVICIOS_SOLICITADOS } from "../../domain/entities/contact-request.ts";
import {
  ESTADOS_REMATE,
  TIPOS_INMUEBLE,
  TIPOS_REMATE,
} from "../../domain/entities/remate.ts";
import { USER_ROLES, USER_STATUSES } from "../../domain/entities/user.ts";
import { ESTADOS_VENTA } from "../../domain/entities/venta.ts";

const tsvector = customType<{ data: string }>({
  dataType: () => "tsvector",
});

export const tipoInmuebleEnum = pgEnum("tipo_inmueble", TIPOS_INMUEBLE);
export const estadoRemateEnum = pgEnum("estado_remate", ESTADOS_REMATE);
export const tipoRemateEnum = pgEnum("tipo_remate", TIPOS_REMATE);
export const estadoVentaEnum = pgEnum("estado_venta", ESTADOS_VENTA);
export const servicioSolicitadoEnum =pgEnum("servicio_solicitado", SERVICIOS_SOLICITADOS);
export const userRoleEnum = pgEnum("user_role", USER_ROLES);
export const eventTypeEnum = pgEnum("event_type", EVENT_TYPES);
export const userStatusEnum = pgEnum("user_status", USER_STATUSES);

// Better Auth (usePlural: true): users, sessions, accounts, verifications
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    // Por defecto un cliente sin privilegios; los administradores se crean por seed con rol explícito.
    role: userRoleEnum("role").notNull().default("user"),
    status: userStatusEnum("status").notNull().default("activo"),
    // Último inicio de sesión y momento en que aceptó términos y política de privacidad.
    lastLoginAt: timestamp("last_login_at"),
    consentAt: timestamp("consent_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("users_created_at_idx").on(t.createdAt),
    index("users_last_login_at_idx").on(t.lastLoginAt),
    index("users_role_status_idx").on(t.role, t.status),
    // Búsqueda por nombre o correo con ILIKE '%texto%' (pg_trgm, ver migración 0002).
    index("users_name_trgm_idx").using("gin", t.name.op("gin_trgm_ops")),
    index("users_email_trgm_idx").using("gin", t.email.op("gin_trgm_ops")),
  ],
);

/** Contadores del limitador de intentos de las acciones públicas (ventana fija por clave). */
export const actionRateLimits = pgTable(
  "action_rate_limits",
  {
    key: varchar("key", { length: 200 }).primaryKey(),
    count: integer("count").notNull(),
    windowStart: timestamp("window_start").notNull().defaultNow(),
  },
  (t) => [index("action_rate_limits_window_start_idx").on(t.windowStart)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId)],
);

export const accounts = pgTable(
  "accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("accounts_user_id_idx").on(t.userId)],
);

export const verifications = pgTable(
  "verifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("verifications_identifier_idx").on(t.identifier)],
);

export const remates = pgTable(
  "remates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 160 }).notNull(),
    nombre: varchar("nombre", { length: 200 }).notNull(),
    descripcion: text("descripcion").notNull(),
    departamento: varchar("departamento", { length: 80 }).notNull(),
    ciudad: varchar("ciudad", { length: 120 }).notNull(),
    municipio: varchar("municipio", { length: 120 }).notNull(),
    direccion: varchar("direccion", { length: 255 }),
    tipoInmueble: tipoInmuebleEnum("tipo_inmueble").notNull(),
    tipoRemate: tipoRemateEnum("tipo_remate").notNull().default("rama_judicial"),
    precioBase: numeric("precio_base", { precision: 14, scale: 2 }).notNull(),
    precioComercial: numeric("precio_comercial", { precision: 14, scale: 2 }),
    precioDerecho: numeric("precio_derecho", { precision: 14, scale: 2 }),
    area: numeric("area", { precision: 10, scale: 2 }),
    habitaciones: integer("habitaciones"),
    banos: integer("banos"),
    estado: estadoRemateEnum("estado").notNull().default("disponible"),
    fechaRemate: timestamp("fecha_remate"),
    imagenes: jsonb("imagenes").$type<string[]>().notNull().default([]),
    imagenPrincipal: text("imagen_principal"),
    destacado: boolean("destacado").notNull().default(false),
    activo: boolean("activo").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    // Derivados de `resenas`: los recalcula el repositorio de reseñas en cada alta o baja.
    calificacionPromedio: numeric("calificacion_promedio", { precision: 3, scale: 2 }),
    calificacionesCount: integer("calificaciones_count").notNull().default(0),
    searchVector: tsvector("search_vector").generatedAlwaysAs(
      sql`to_tsvector('spanish', coalesce(nombre, '') || ' ' || coalesce(descripcion, ''))`,
    ),
  },
  (t) => [
    uniqueIndex("remates_slug_uidx").on(t.slug),
    index("remates_ubicacion_idx").on(t.departamento, t.ciudad, t.municipio),
    index("remates_estado_activo_idx").on(t.estado, t.activo),
    index("remates_precio_base_idx").on(t.precioBase),
    index("remates_destacado_activo_idx").on(t.destacado, t.activo),
    index("remates_tipo_remate_idx").on(t.tipoRemate),
    index("remates_search_idx").using("gin", t.searchVector),
  ],
);

export type RemateRow = typeof remates.$inferSelect;
export type NewRemateRow = typeof remates.$inferInsert;

/** Ventas directas de inmuebles: zona independiente de los remates. */
export const ventas = pgTable(
  "ventas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 160 }).notNull(),
    nombre: varchar("nombre", { length: 200 }).notNull(),
    descripcion: text("descripcion").notNull(),
    departamento: varchar("departamento", { length: 80 }).notNull(),
    ciudad: varchar("ciudad", { length: 120 }).notNull(),
    municipio: varchar("municipio", { length: 120 }).notNull(),
    direccion: varchar("direccion", { length: 255 }),
    tipoInmueble: tipoInmuebleEnum("tipo_inmueble").notNull(),
    precio: numeric("precio", { precision: 14, scale: 2 }).notNull(),
    area: numeric("area", { precision: 10, scale: 2 }),
    habitaciones: integer("habitaciones"),
    banos: integer("banos"),
    estado: estadoVentaEnum("estado").notNull().default("disponible"),
    imagenes: jsonb("imagenes").$type<string[]>().notNull().default([]),
    imagenPrincipal: text("imagen_principal"),
    activo: boolean("activo").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
  },
  (t) => [
    uniqueIndex("ventas_slug_uidx").on(t.slug),
    index("ventas_ubicacion_idx").on(t.departamento, t.ciudad, t.municipio),
    index("ventas_estado_activo_idx").on(t.estado, t.activo),
    index("ventas_precio_idx").on(t.precio),
  ],
);

export type VentaRow = typeof ventas.$inferSelect;

export const resenas = pgTable(
  "resenas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    remateId: uuid("remate_id")
      .notNull()
      .references(() => remates.id, { onDelete: "cascade" }),
    nombre: varchar("nombre", { length: 120 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    telefono: varchar("telefono", { length: 30 }).notNull(),
    comentario: text("comentario").notNull(),
    // Nulo solo en las reseñas anteriores a las calificaciones.
    calificacion: smallint("calificacion"),
    // Antiabuso (nulos en reseñas anteriores): el correo sin alias y la IP como HMAC, nunca en claro.
    emailClave: varchar("email_clave", { length: 255 }),
    ipHash: varchar("ip_hash", { length: 64 }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("resenas_remate_created_idx").on(t.remateId, t.createdAt),
    // Una reseña por persona y remate; los nulos (reseñas anteriores) no chocan entre sí.
    uniqueIndex("resenas_remate_email_clave_uidx").on(t.remateId, t.emailClave),
    index("resenas_ip_created_idx").on(t.ipHash, t.createdAt),
    check("resenas_calificacion_rango", sql`${t.calificacion} between 1 and 5`),
  ],
);

export const solicitudesContacto = pgTable(
  "solicitudes_contacto",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    nombre: varchar("nombre", { length: 120 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    telefono: varchar("telefono", { length: 30 }),
    mensaje: text("mensaje").notNull(),
    servicio: servicioSolicitadoEnum("servicio").notNull().default("informacion"),
    remateId: uuid("remate_id").references(() => remates.id, {
      onDelete: "set null",
    }),
    leida: boolean("leida").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("solicitudes_contacto_created_at_idx").on(t.createdAt),
    index("solicitudes_contacto_remate_id_idx").on(t.remateId),
  ],
);

/**
 * Eventos de alcance (visitas, ingresos, registros). Solo datos mínimos: un identificador anónimo
 * de visitante, la ruta y, en login/registro, el usuario. Sin IP, correo ni user-agent.
 */
export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    sessionId: uuid("session_id").notNull(),
    eventType: eventTypeEnum("event_type").notNull(),
    path: varchar("path", { length: 200 }),
    // Con zona horaria: los periodos semanal y mensual se calculan en hora de Colombia.
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // Conteos por tipo y periodo (visitas, ingresos, registros).
    index("events_type_created_idx").on(t.eventType, t.createdAt),
    index("events_created_idx").on(t.createdAt),
    // Visitantes únicos y deduplicación de recargas.
    index("events_session_created_idx").on(t.sessionId, t.createdAt),
    // Páginas más vistas.
    index("events_path_created_idx").on(t.path, t.createdAt),
    index("events_user_idx").on(t.userId).where(sql`${t.userId} is not null`),
  ],
);
