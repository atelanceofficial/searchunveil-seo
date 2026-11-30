import { useEffect, useState } from 'preact/hooks';
import { localToday, msUntilNextLocalDay } from './dates.ts';

/**
 * The person's calendar date, kept current for as long as the page stays open: it turns over
 * at local midnight, and is read again whenever the page is shown, because timers stop while a
 * device sleeps or a background tab rests.
 */
export function useLocalToday(): string {
  const [today, setToday] = useState(localToday);
  useEffect(() => {
    let timer = 0;
    const update = () => {
      // An unchanged date leaves the page as it is.
      setToday(localToday());
      window.clearTimeout(timer);
      timer = window.setTimeout(update, msUntilNextLocalDay());
    };
    const onShow = () => {
      if (document.visibilityState === 'visible') update();
    };
    update();
    document.addEventListener('visibilitychange', onShow);
    window.addEventListener('pageshow', onShow);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onShow);
      window.removeEventListener('pageshow', onShow);
    };
  }, []);
  return today;
}
