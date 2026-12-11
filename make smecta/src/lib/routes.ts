/** Pages with a white background (the navbar is always solid there, and route loaders use the light tone). */
export function isLightRoute(pathname: string) {
  return /\/(contact|consultation|resources)\/?$/.test(pathname);
}

/** The Home page in any locale: `/`, `/fr`, `/ar` (trailing slash optional). */
export function isHomeRoute(pathname: string) {
  return /^\/(?:fr|ar)?\/?$/.test(pathname);
}
