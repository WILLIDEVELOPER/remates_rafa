# Remates Vargas

Aplicación web para publicar y gestionar **remates de vivienda en Colombia**.

- **Sitio público**: landing, listado filtrable (con filtros en la URL), detalle con galería, mapa y reseñas, contacto.
- **Cuentas gratuitas de clientes** (`/registro`, `/ingresar`, `/mi-cuenta`): sin planes ni pagos. La dirección exacta, el mapa y las fotos adicionales de cada ficha solo se ven con sesión (ver [Contenido protegido](#contenido-protegido)).
- **Panel administrativo** (`/admin`): dashboard, CRUD de remates con subida de imágenes, bandeja de solicitudes, moderación de reseñas por remate, limpieza de imágenes huérfanas, **libreta de clientes** (`/admin/clientes`) y **analítica de alcance** semanal y mensual (`/admin/analitica`).

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions) · React 19 · TypeScript estricto |
| UI | HeroUI v3 · Tailwind CSS 4 · `lucide-react` · `motion` (solo en el hero) |
| Base de datos | PostgreSQL en **Neon** · Drizzle ORM + `drizzle-kit` |
| Autenticación | Better Auth (correo y contraseña): administradores por seed, clientes con registro gratuito |
| Imágenes | **Neon Object Storage** (compatible con S3, bucket privado) |
| Formularios | React Hook Form + Zod (se validan de nuevo en el servidor) |
| Gestor de paquetes | pnpm |

## Arquitectura

**Backend → Clean Architecture** (`src/server/`). Las dependencias solo apuntan hacia adentro:

```
src/server/
  domain/          Entidades y reglas de negocio, interfaces de repositorios y servicios, errores.
                   No importa nada de las demás capas.
  application/     Casos de uso, DTOs y mappers. Solo dependen de interfaces del dominio.
  infrastructure/  Drizzle (schema, migraciones, repositorios), Better Auth, almacenamiento S3.
  presentation/    Server Actions, validadores Zod, guard de administrador, route handlers.
```

Las Server Actions son la frontera entre la UI y los casos de uso: validan con Zod, ejecutan el caso de
uso y devuelven `{ ok, data }` o `{ ok: false, error }`. Toda acción administrativa llama a `requireAdmin()`.
Las excepciones son los *route handlers* `POST /api/events` (las visitas necesitan `fetch keepalive`, que una
Server Action no ofrece) y `/api/auth/*` (Better Auth).

**Frontend → Feature-Based Architecture** (`src/features/`). Cada feature (`landing`, `remates`, `contact`, `reviews`,
`auth`, `analytics`, `admin`) es autónomo y expone un `index.ts`. **Ningún feature importa de otro**: lo compartido vive en
`src/components/ui`, `src/components/layout` y `src/lib`, y las páginas de `src/app` los componen.

```
src/
  app/              Rutas (público en (public), panel en admin/(panel), login admin en admin/(auth))
  components/       Compartidos: ui/, layout/, branding/
  features/         landing · remates · contact · reviews · auth · admin
  lib/              Utilidades (formato COP/fechas, slug, datos de Colombia, constantes del sitio)
  server/           Backend (ver arriba)
  proxy.ts          Protege /admin/* (en Next 16 reemplaza a middleware.ts)
```

## Puesta en marcha local

Requisitos: **Node 22.18+** (se usa 24) y **pnpm**.

```bash
pnpm install
cp .env.example .env.local        # y completa los valores (ver tabla)
pnpm db:migrate                   # crea las tablas en Neon
pnpm db:seed                      # 12 remates de ejemplo + usuario administrador
pnpm dev                          # http://localhost:3000
```

Panel: <http://localhost:3000/admin/login>. El seed crea `admin@remates.co` con la clave de ejemplo
`Admin123!` — **cámbiala** (ver más abajo).

### Variables de entorno

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Cadena de conexión de Neon (la *pooled*). |
| `BETTER_AUTH_SECRET` | Secreto de sesiones. Mínimo 32 caracteres aleatorios. |
| `BETTER_AUTH_URL` | URL pública del sitio (`http://localhost:3000` en local). |
| `NEXT_PUBLIC_APP_URL` | Igual que la anterior; se usa para canonical, sitemap y Open Graph. |
| `AWS_ENDPOINT_URL_S3` / `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` / `AWS_REGION` | Credencial S3 de Neon Object Storage. |
| `S3_BUCKET` | Nombre del bucket (por defecto `uploads`). |
| `ORPHAN_MIN_AGE_MINUTES` | Opcional. Antigüedad mínima para considerar huérfana una imagen (por defecto 60). |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Solo para los scripts de administrador. |

### Scripts

| Comando | Qué hace |
|---|---|
| `pnpm dev` / `build` / `start` | Desarrollo, build de producción y servidor de producción. |
| `pnpm lint` / `typecheck` | ESLint y `tsc --noEmit`. |
| `pnpm db:generate` | Genera una migración a partir de `schema.ts`. |
| `pnpm db:migrate` | Aplica las migraciones pendientes. |
| `pnpm db:studio` | Explorador visual de la base de datos. |
| `pnpm db:seed` | Remates de ejemplo + administrador (también `db:seed:remates` y `db:seed:admin`). |
| `pnpm db:admin-password` | Cambia la clave de la cuenta de `ADMIN_EMAIL` (administrador **o cliente**: sirve para ayudar a un cliente que olvidó su clave) y cierra sus sesiones. Mínimo 12 caracteres. |
| `pnpm db:delete-user` | Elimina la cuenta de un cliente (`CLIENT_EMAIL=...`) a pedido suyo. No borra administradores ni sus reseñas o mensajes de contacto. |
| `pnpm db:seed:analytics` | Siembra ~11 000 eventos de prueba para validar la analítica; `-- --clean` los borra. Se niega a mezclarse con eventos reales: úsalo en una rama de Neon. |
| `pnpm storage:cors` | Restringe los orígenes que pueden subir imágenes al bucket. |

Los scripts `db:*` y `storage:cors` corren con Node directamente (sin `tsx`), por eso el código del servidor
importa con extensión `.ts`.

## Imágenes

El bucket es **privado**. En la base solo se guardan las *keys* (`remates/<uuid>.jpg`):

1. En el panel, el navegador pide una URL prefirmada (válida 5 min, atada al tipo y tamaño exactos del archivo) y
   sube **directo** al bucket. Se aceptan JPG, PNG y WebP de hasta 5 MB, máximo 10 por remate.
2. El sitio las sirve por `/api/images/remates/<key>`, que lee del bucket con caché larga y ETag. Las
   credenciales nunca llegan al navegador.

### Imágenes huérfanas

Si alguien sube una imagen y no guarda el formulario, el archivo queda en el bucket sin usar. El panel incluye la
sección **Imágenes huérfanas** (`/admin/imagenes`) para revisarlas y eliminarlas (una a una, varias o todas).

- Una imagen es huérfana si está en el bucket y **ningún remate la usa, ni activo ni eliminado** (un remate
  eliminado se puede restaurar, así que conserva sus fotos).
- Solo se consideran las imágenes que generó la subida (`remates/<uuid>.jpg|png|webp`); cualquier otro objeto
  del bucket no se toca.
- Las subidas de **menos de 1 hora** no se listan, por si pertenecen a un formulario que aún no se guardó. El
  margen se cambia con `ORPHAN_MIN_AGE_MINUTES`.
- Antes de borrar se vuelve a comprobar en el servidor que cada imagen siga siendo huérfana: si mientras tanto
  alguien la asignó a un remate, no se elimina. El borrado es definitivo.

## Despliegue en Vercel + Neon

1. **Neon**: ya tienes el proyecto y el bucket. Anota `DATABASE_URL` y la credencial S3.
2. **Migraciones en producción** (una vez, y después de cada cambio de esquema), desde tu máquina y **antes** de
   publicar el código nuevo:
   ```bash
   DATABASE_URL="<cadena de producción>" pnpm exec drizzle-kit migrate
   ```
   > Haz commit de **todos** los archivos de `src/server/infrastructure/db/migrations/` (incluida `meta/`): sin ellos
   > una base nueva no se puede reconstruir. La migración `0008` lleva un `COMMIT` explícito a propósito: Postgres no
   > deja usar un valor de enum recién creado (`user`) en la misma transacción, y drizzle aplica todas las
   > pendientes juntas.
   > Usa una rama de Neon distinta para *Preview* y otra para *Production* si no quieres mezclar datos.
3. **Vercel**: importa el repositorio (framework *Next.js*, el build usa `pnpm build`). `vercel.json` fija la región
   `iad1` (Virginia), la más cercana a Neon `us-east-2`.
4. **Variables de entorno** en Vercel (*Production* y *Preview*): todas las de la tabla. Ojo con estas:
   - `DATABASE_URL` debe existir también **durante el build** (la landing se genera con datos de la base).
   - `BETTER_AUTH_URL` y `NEXT_PUBLIC_APP_URL` deben ser la URL real (`https://tu-dominio.com`), sin barra final.
   - `BETTER_AUTH_SECRET`: genera uno nuevo para producción.
5. **Crea el administrador de producción** apuntando a la base de producción:
   ```bash
   ADMIN_EMAIL="tu@correo.co" ADMIN_PASSWORD="una-clave-larga-y-unica" \
   DATABASE_URL="<cadena de producción>" \
   node --env-file=.env.local src/server/infrastructure/db/seed-admin.ts
   ```
   (Si usas el `.env.local` de siempre, define esas variables en la misma línea para que prevalezcan.) El seed
   de remates de ejemplo es opcional: no lo ejecutes en producción si no quieres datos de muestra.
6. **Restringe el CORS del bucket** a tu dominio:
   ```bash
   CORS_ORIGINS="https://tu-dominio.com" pnpm storage:cors
   ```
   Para seguir desarrollando en local, añade también `http://localhost:3000` (separados por coma).
7. **Dominio**: añádelo en Vercel y actualiza `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL`.

### Lista de verificación después de publicar

- [ ] Entrar a `/admin/login`, crear un remate con imágenes y verlo en el sitio público.
- [ ] `https://tu-dominio.com/sitemap.xml` y `/robots.txt` responden con tu dominio.
- [ ] Compartir un remate en WhatsApp/Facebook muestra su foto (Open Graph).
- [ ] La clave de ejemplo `Admin123!` **no** existe en producción.
- [ ] Rotaste las credenciales de Neon (base de datos y bucket) si alguna vez se compartieron en un chat o repositorio.

## Contenido que debes reemplazar

- Teléfono, correo y dirección: `src/lib/site.ts` (hoy son **datos de ejemplo**).
- Video del hero: constante `HERO_VIDEO_URL` en el mismo archivo.
- Logo: `src/components/branding/logo.tsx` (hoy es una marca de texto "RV · Remates Vargas").
- Términos y condiciones y política de privacidad: `src/lib/legal-content.ts` es un **borrador** redactado según lo que
  el sitio hace hoy (datos, cookies, proveedores, Ley 1581 de 2012). **Debe revisarlo un abogado antes de publicar**, y
  actualizarse (junto con `LEGAL_UPDATED`) si cambia lo que el sitio recopila. Sus datos de contacto salen de `site.ts`.
- Las fotos de los remates de ejemplo son de Unsplash y no corresponden a inmuebles reales.

## Cuentas de clientes

Registro y acceso gratuitos (sin planes ni pagos) para ver el contenido protegido y quedar en la libreta de clientes.

- **Rutas**: `/registro`, `/ingresar`, `/mi-cuenta` (datos, cambio de contraseña, cerrar sesión). El registro exige aceptar
  términos y política de privacidad y guarda esa fecha (`users.consent_at`).
- **Roles** (`src/server/domain/entities/user.ts`): `user` (cliente, por defecto), `admin` y `super_admin`. Solo los dos últimos
  entran a `/admin` (`isAdminRole`). El rol por defecto es `user` tanto en la base como en Better Auth, y `role` no se puede
  enviar desde el cliente. Un administrador se crea solo por seed (`pnpm db:seed:admin`, variables `ADMIN_*`).
- **Registro e inicio de sesión pasan solo por Server Actions** (`registerAction`, `userLoginAction`). Las rutas HTTP
  `/api/auth/sign-up/email` y `/api/auth/sign-in/email` responden 404 a propósito: dejarlas abiertas permitiría saltarse el
  consentimiento y el límite de intentos. El resto de Better Auth (sesión, cierre de sesión) sigue disponible.
- **Límite de intentos**: el de Better Auth solo corre en peticiones HTTP y no sirve en serverless (memoria por instancia),
  así que las acciones usan un limitador propio sobre Postgres (`action_rate_limits`, una sentencia atómica por intento):
  inicio de sesión 5 por correo y 15 por IP cada 10 min; registro 5 por IP y 3 por correo cada hora; cambio de contraseña
  5 cada 10 min. Se guardan huellas HMAC, nunca la IP ni el correo en claro. Si el limitador falla, deja pasar (no bloquea).
- **Suspender una cuenta** (`/admin/clientes`) cambia el estado y cierra sus sesiones en una sola transacción. Una sesión que
  ya estaba abierta puede tardar hasta 60 s en caer (caché firmada de la cookie); el reingreso se bloquea de inmediato.
- Cada ingreso borra las sesiones vencidas hace más de 30 días (`auth.ts`), para no acumular IP y navegador sin necesidad.

## Contenido protegido

Es un *soft gate*: lo que posiciona (título, precio, ciudad, foto principal, descripción, requisitos DIAN, reseñas) sigue
público; lo siguiente solo se ve con sesión:

- dirección exacta y mapa (`PROTECTED_CONTENT.ubicacion`),
- fotos adicionales a la principal (`PROTECTED_CONTENT.fotosAdicionales`).

La lista está en **un solo archivo**: `src/server/application/mappers/protected-content.ts`. El bloqueo ocurre en el servidor,
antes de que el dato salga (`lockProtectedContent`), no con CSS ni en el cliente; así el dato no aparece en el HTML ni en el
payload de React. Los listados, destacados y relacionados (que viven en páginas cacheadas) se bloquean siempre; solo las
fichas de remate y de venta directa miran la sesión (por eso son dinámicas, y responden `private, no-store`).

> Las fotos se sirven por `/api/images/<key>` sin autenticar: las claves son UUID inadivinables y ya no salen en respuestas
> para anónimos, pero quien conozca una URL exacta puede abrirla. Cerrarlo del todo requeriría URLs firmadas.

## Analítica

Panel `/admin/analitica`: visitas, visitantes únicos, páginas vistas, ingresos y registros por **semana** o **mes** (últimos 12
periodos, hora de Colombia, la semana empieza el lunes), gráficos, tabla y páginas más vistas. No hay vista anual.

- **Qué se mide** (`events`): `page_view` (lo envía `PageViewTracker` a `POST /api/events`), `login` y `signup` (los registran
  las acciones de autenticación). Se guarda un identificador anónimo de visitante (cookie `rv_sid`, HTTP-only, ~400 días), la
  ruta y la fecha; el usuario solo en login y registro. Sin IP, correo ni user-agent.
- **Qué NO cuenta**: robots (user-agent), prefetch, peticiones de otros sitios, administradores, rutas desconocidas, recargas
  del mismo visitante y ruta dentro de 30 s, y más de 240 visitas por IP cada 10 min.
- **Rutas medibles**: lista cerrada en `src/server/domain/rules/analytics-rules.ts`. **Si agregas una página pública nueva,
  agrégala ahí o no contará.**
- **Definiciones**: *visitantes únicos* = `rv_sid` distintos con alguna página vista; *visitas* = pares visitante + día
  distintos (quien vuelve otro día suma otra visita); *páginas vistas* = eventos `page_view`.
- **Consultas**: una sola agregación por rango (`generate_series` + `date_trunc` en `America/Bogota`, con periodos vacíos en 0),
  sobre los índices de `events`. Está validada contra un cálculo independiente con datos de prueba (`pnpm db:seed:analytics`).
- **Escala**: se consulta `events` en crudo, que sobra para el tráfico de un sitio como este. Si llegara a millones de filas,
  el siguiente paso es una tabla de agregados diarios y una política de retención (hoy los eventos no se borran).

## Seguridad

- Sesión en cookies `httpOnly`; el rol se verifica en el proxy (`/admin/*`), en el layout del panel y en **cada Server Action**
  administrativa (dos capas: un cliente con sesión no entra al panel ni puede ejecutar sus acciones).
- `DATABASE_URL` y el acceso a la base solo existen en el servidor.
- Entradas validadas con Zod en el servidor; redirecciones `next` limitadas a rutas internas; errores de usuario traducidos a
  mensajes claros y los desconocidos solo se registran en el log del servidor.
- Límite de intentos propio (ver [Cuentas de clientes](#cuentas-de-clientes)). El formulario de contacto solo tiene un campo
  trampa anti-spam: si recibes spam, añade un límite de envíos o un captcha.
- Cabeceras de seguridad básicas en `next.config.ts` (sin CSP: el sitio incrusta Google Maps y el video del hero).

## Decisiones y pendientes conocidos

- **Sin verificación de correo ni recuperación de contraseña por correo** (no hay proveedor de correo). Un cliente que olvida
  su clave te escribe y tú la restableces con `pnpm db:admin-password` (`ADMIN_EMAIL=cliente@... ADMIN_PASSWORD=...`). Siguiente
  paso natural: Resend + `emailVerification` y `sendResetPassword` de Better Auth. Mientras tanto, la libreta puede tener
  correos falsos o mal escritos.
- **Correo duplicado**: el registro avisa "ya existe una cuenta con ese correo" (mejor experiencia, pero permite saber si un
  correo está registrado); está protegido por el límite de intentos.
- **Supresión de datos**: se atiende a pedido con `pnpm db:delete-user`. No hay botón de "eliminar mi cuenta".
- **Sin banner de cookies**: las dos cookies son propias (sesión y visitante anónimo), sin publicidad ni seguimiento entre sitios,
  y están descritas en la política de privacidad. Si se agregan analíticas o publicidad de terceros, hay que añadir
  consentimiento previo.
- **Next.js 16.4.2** muestra un aviso de vulnerabilidad conocida al arrancar `next dev`/`next build` (el primer intento falla y
  el siguiente continúa). Conviene planear la actualización.
- **Retención**: sesiones vencidas 30 días; eventos de analítica sin límite; reseñas y solicitudes de contacto mientras no se
  borren desde el panel.

## Datos de Colombia

`src/lib/colombia.ts` incluye los 32 departamentos más Bogotá D.C. y datos de referencia de ciudades y
municipios para Antioquia, Cundinamarca, Bogotá, Valle del Cauca, Atlántico, Bolívar y Santander. En los demás
departamentos el panel permite escribir ciudad y municipio a mano; los filtros del sitio público filtran por esos
textos tal como se guardaron.
