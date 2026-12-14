/** Enlaces a registro o ingreso que devuelven a la página de origen al terminar. */
export function accountHref(page: "registro" | "ingresar", next: string): string {
  return `/${page}?next=${encodeURIComponent(next)}`;
}
