CREATE TYPE "public"."user_status" AS ENUM('activo', 'suspendido');--> statement-breakpoint
CREATE TABLE "action_rate_limits" (
	"key" varchar(200) PRIMARY KEY NOT NULL,
	"count" integer NOT NULL,
	"window_start" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "status" "user_status" DEFAULT 'activo' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "last_login_at" timestamp;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "consent_at" timestamp;--> statement-breakpoint
CREATE INDEX "action_rate_limits_window_start_idx" ON "action_rate_limits" USING btree ("window_start");