const MAX_ATTEMPTS = 50;

/** Lo único que necesita para buscar un slug libre (lo cumplen remates y ventas). */
interface SlugLookup {
  slugExists(slug: string): Promise<boolean>;
}

/** Devuelve `base`, o `base-2`, `base-3`... hasta encontrar un slug libre. */
export async function findAvailableSlug(
  remates: SlugLookup,
  base: string,
  fallback = "remate",
): Promise<string> {
  const root = base || fallback;

  if (!(await remates.slugExists(root))) return root;

  for (let suffix = 2; suffix <= MAX_ATTEMPTS; suffix++) {
    const candidate = `${root.slice(0, 160 - String(suffix).length - 1)}-${suffix}`;
    if (!(await remates.slugExists(candidate))) return candidate;
  }

  return `${root.slice(0, 140)}-${crypto.randomUUID().slice(0, 8)}`;
}
