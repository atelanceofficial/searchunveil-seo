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

/** Whether the cover's threads are paused, for as long as the page stays open. Nothing is stored. */
let threadsPaused = false;

export function useThreadsPaused(): readonly [boolean, (paused: boolean) => void] {
  const [paused, setPaused] = useState(threadsPaused);
  return [
    paused,
    (next: boolean) => {
      threadsPaused = next;
      setPaused(next);
    },
  ];
}
