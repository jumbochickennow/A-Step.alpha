const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' https://challenges.cloudflare.com https://plausible.io",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob:",
  "connect-src 'self' https://challenges.cloudflare.com https://plausible.io",
  'frame-src https://challenges.cloudflare.com',
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://wa.me https://api.whatsapp.com",
  "manifest-src 'self'",
  'upgrade-insecure-requests',
].join('; ');

export const SECURITY_HEADERS = {
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'X-XSS-Protection': '0',
} as const;

export function applySecurityHeaders(response: Response): Response {
  const hardened = new Response(response.body, response);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (name === 'Referrer-Policy' && hardened.headers.get(name) === 'no-referrer') continue;
    hardened.headers.set(name, value);
  }
  return hardened;
}

// The zone serves two Worker routes (wrangler.json): www.astepimmigration.space/*
// and the bare apex astepimmigration.space/*. The bare apex is the single
// canonical host; www always redirects here.
//
// Why the apex and not www (Dec 2026): Algerian ISP DNS hands `www` shared
// Cloudflare anycast IPs (188.114.96.7 / 188.114.97.7) that are blocked
// inside Algeria, so every visitor sent to www timed out. The apex resolves
// to different shared IPs that are reachable there. Keep both routes so old
// www links and bookmarks still land via this redirect.
const CANONICAL_HOST = 'astepimmigration.space';
const WWW_HOST = 'www.astepimmigration.space';

/**
 * Redirects to HTTPS and/or the canonical apex host in one 308, preserving
 * the full path and query string. Returns null when the request already
 * targets https://astepimmigration.space (or is local dev — never redirected).
 */
export function httpsRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (local) return null;
  const isWww = url.hostname === WWW_HOST;
  if (url.protocol !== 'http:' && !isWww) return null;
  url.protocol = 'https:';
  if (isWww) url.hostname = CANONICAL_HOST;
  return Response.redirect(url.toString(), 308);
}

export function consultationRedirect(request: Request): Response | null {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  if (!/^\/(?:fr\/|ar\/)?prices\/?$/.test(url.pathname)) return null;
  url.pathname = url.pathname.replace(/prices\/?$/, 'consultation');
  return Response.redirect(url.toString(), 308);
}

export function aboutRedirect(request: Request): Response | null {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  if (!/^\/(?:fr\/|ar\/)?about\/?$/.test(url.pathname)) return null;
  url.pathname = url.pathname.replace(/about\/?$/, '');
  url.hash = 'about';
  return Response.redirect(url.toString(), 308);
}
