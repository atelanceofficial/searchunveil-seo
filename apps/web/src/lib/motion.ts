import { useEffect, useState } from 'preact/hooks';

const REDUCED = '(prefers-reduced-motion: reduce)';

/** Whether the person has asked their device for less motion; follows the setting as it changes. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => window.matchMedia(REDUCED).matches);
  useEffect(() => {
    const query = window.matchMedia(REDUCED);
    const update = () => {
      setReduced(query.matches);
    };
    query.addEventListener('change', update);
    return () => {
      query.removeEventListener('change', update);
    };
  }, []);
  return reduced;
}

/** Each illustration remembers its own state across navigation for this page visit. */
const pausedArt = { globe: false, signal: false, galaxy: false, saturn: false, tool: false };

export function useArtPaused(
  art: keyof typeof pausedArt,
): readonly [boolean, (paused: boolean) => void] {
  const [paused, setPaused] = useState(pausedArt[art]);
  return [
    paused,
    (next: boolean) => {
      pausedArt[art] = next;
      setPaused(next);
    },
  ];
}
