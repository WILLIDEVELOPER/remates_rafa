ALTER TYPE "public"."user_role" ADD VALUE 'user';
--> statement-breakpoint
-- Postgres no permite usar un valor de enum nuevo en la misma transaccion que lo crea, y drizzle
-- aplica todas las migraciones pendientes en una sola transaccion. Este COMMIT confirma el valor
-- para que la migracion siguiente (default = 'user') pueda usarlo tambien en bases nuevas.
COMMIT;
