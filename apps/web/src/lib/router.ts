import { useEffect, useState } from 'preact/hooks';

/**
 * Hash-based routes, so the static build works from any folder or host without server rules.
 */
export const ROUTES = [
  'home',
  'search-console',
  'page-review',
  'visibility',
  'mentions',
  'privacy',
] as const;

export type HomeSection = 'galaxy' | 'tools';
export type Route = HomeSection | (typeof ROUTES)[number] | 'sample' | 'not-found';

/** Plain names (`#mentions`): the form every host passes through intact; `#/mentions` still works. */
export function href(route: (typeof ROUTES)[number] | 'sample'): string {
  return `#${route}`;
}

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  if (path === 'sample' || path === 'galaxy' || path === 'tools') return path;
  if (path === '') return 'home';
  return (ROUTES as readonly string[]).includes(path) ? (path as Route) : 'not-found';
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const update = () => {
      setRoute(parseRoute(window.location.hash));
    };
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('hashchange', update);
    };
  }, []);
  return route;
}
