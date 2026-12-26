import { useEffect, useState } from 'preact/hooks';

/**
 * Hash-based routes, so the static build works from any folder or host without server rules.
 */
export const ROUTES = [
  'home',
  'search-console',
  'all-searches',
  'page-review',
  'visibility',
  'mentions',
  'privacy',
] as const;

export const SECTION_HEADINGS = {
  setup: 'agent-title',
  tools: 'library-heading',
  'tools/all-searches': 'preview-all-searches',
  'tools/page-review': 'preview-page-review',
  'tools/visibility': 'preview-visibility',
  'tools/mentions': 'preview-mentions',
  showcase: 'showcase-title',
  principles: 'principles-title',
} as const;

export type HomeSection = keyof typeof SECTION_HEADINGS;
export type Route =
  HomeSection | (typeof ROUTES)[number] | 'sample' | 'compare' | 'ai-check' | 'not-found';

export function isHomeSection(path: string): path is HomeSection {
  return Object.hasOwn(SECTION_HEADINGS, path);
}

/** Plain names (`#mentions`): the form every host passes through intact; `#/mentions` still works. */
export function href(
  route: (typeof ROUTES)[number] | 'sample' | 'compare' | 'ai-check' | HomeSection,
): string {
  return `#${route}`;
}

/** Links shared before these sections had their present names still arrive. */
const RENAMED: Readonly<Record<string, HomeSection>> = {
  galaxy: 'principles',
  saturn: 'principles',
};

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  if (Object.hasOwn(RENAMED, path)) return RENAMED[path] ?? 'home';
  if (path === 'sample' || path === 'compare' || path === 'ai-check' || isHomeSection(path))
    return path;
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
    // The pre-rendered links are usable before effects run. Catch a navigation
    // between the initial render and the moment the listener is attached.
    update();
    return () => {
      window.removeEventListener('hashchange', update);
    };
  }, []);
  return route;
}
