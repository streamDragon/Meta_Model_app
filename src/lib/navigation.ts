export interface RouteTarget { id: string; route: string }

// Retired duplicate routes keep working: an old link opens the screen it duplicated.
export const ROUTE_ALIASES: Readonly<Record<string, string>> = {
  'gforce-action-map': 'gforce-clinic',
};

// Old shared ?tab= links, /feature/<id> paths (vercel.json rewrites), and current # routes
// resolve through the same registry. A malformed fragment or path must never crash the app.
export function resolveRoute(
  hash: string,
  search: string,
  targets: readonly RouteTarget[],
  pathname = '',
): string {
  let fragment = '';
  try { fragment = decodeURIComponent(hash.replace(/^#/, '')); } catch { /* invalid link */ }
  const query = new URLSearchParams(search).get('tab') ?? '';
  let pathId = '';
  const match = pathname.match(/^\/feature\/([^/?#]+)/);
  if (match) {
    try { pathId = decodeURIComponent(match[1]); } catch { /* invalid path */ }
  }
  const candidates = [fragment, query, pathId].map((id) => ROUTE_ALIASES[id] ?? id);
  return candidates.find((id) => targets.some((target) => target.id === id)) ?? 'home';
}
