/**
 * Contenido de las fichas que solo ven las personas con sesión ("soft gate"). Es la ÚNICA lista:
 * para proteger o liberar algo basta cambiar estos valores.
 *
 * Lo demás (título, precio, ciudad, foto principal, descripción, requisitos DIAN, reseñas) sigue
 * público a propósito: es lo que posiciona en buscadores y atrae visitas.
 */
export const PROTECTED_CONTENT = {
  /** Dirección exacta y mapa. */
  ubicacion: true,
  /** Fotos de la galería además de la principal. */
  fotosAdicionales: true,
} as const;

/** Campos de un DTO de ficha (remate o venta directa) que pueden quedar bloqueados. */
export interface LockableDto {
  direccion: string | null;
  imagenes: string[];
  imagenUrls: string[];
  imagenPrincipalUrl: string | null;
  ubicacionBloqueada: boolean;
  fotosOcultas: number;
}

/**
 * Quita del DTO lo protegido ANTES de que salga del servidor, para que no viaje en el HTML ni
 * en el payload de React (ocultarlo solo con CSS o en el cliente lo dejaría al alcance de todos).
 * También elimina las referencias de `imagenes`, que permitirían pedir las fotos por su URL.
 */
export function lockProtectedContent<T extends LockableDto>(dto: T): T {
  const locked = { ...dto };

  if (PROTECTED_CONTENT.ubicacion) {
    locked.direccion = null;
    locked.ubicacionBloqueada = true;
  }

  if (PROTECTED_CONTENT.fotosAdicionales) {
    const visible = dto.imagenPrincipalUrl ?? dto.imagenUrls[0] ?? null;
    locked.imagenUrls = visible ? [visible] : [];
    locked.imagenes = [];
    locked.fotosOcultas = Math.max(0, dto.imagenUrls.length - (visible ? 1 : 0));
  }

  return locked;
}
