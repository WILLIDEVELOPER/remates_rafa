CREATE TYPE "public"."estado_venta" AS ENUM('disponible', 'reservado', 'vendido');--> statement-breakpoint
CREATE TABLE "ventas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(160) NOT NULL,
	"nombre" varchar(200) NOT NULL,
	"descripcion" text NOT NULL,
	"departamento" varchar(80) NOT NULL,
	"ciudad" varchar(120) NOT NULL,
	"municipio" varchar(120) NOT NULL,
	"direccion" varchar(255),
	"tipo_inmueble" "tipo_inmueble" NOT NULL,
	"precio" numeric(14, 2) NOT NULL,
	"area" numeric(10, 2),
	"habitaciones" integer,
	"banos" integer,
	"estado" "estado_venta" DEFAULT 'disponible' NOT NULL,
	"imagenes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"imagen_principal" text,
	"activo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"created_by" uuid
);
--> statement-breakpoint
ALTER TABLE "ventas" ADD CONSTRAINT "ventas_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ventas_slug_uidx" ON "ventas" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "ventas_ubicacion_idx" ON "ventas" USING btree ("departamento","ciudad","municipio");--> statement-breakpoint
CREATE INDEX "ventas_estado_activo_idx" ON "ventas" USING btree ("estado","activo");--> statement-breakpoint
CREATE INDEX "ventas_precio_idx" ON "ventas" USING btree ("precio");