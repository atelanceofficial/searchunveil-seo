import { useEffect, useState } from 'preact/hooks';

/** Whether a media query holds; follows it as the window or a setting changes. */
export function useMedia(media: string): boolean {
  const [holds, setHolds] = useState(() => window.matchMedia(media).matches);
  useEffect(() => {
    const query = window.matchMedia(media);
    const update = () => {
      setHolds(query.matches);
    };
    query.addEventListener('change', update);
    return () => {
      query.removeEventListener('change', update);
    };
  }, [media]);
  return holds;
}

/** Whether the person has asked their device for less motion. */
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');

/** Whether the visitor stopped the Earth, kept while they move between the pages. */
let globePaused = false;

export function useGlobePaused(): readonly [boolean, (paused: boolean) => void] {
  const [paused, setPaused] = useState(globePaused);
  return [
    paused,
    (next: boolean) => {
      globePaused = next;
      setPaused(next);
    },
  ];
}
