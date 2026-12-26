import { useEffect, useState } from 'react';

/**
 * Isolated ticking clock hook preventing whole-page re-renders.
 */
export function useClock(interval: 'second' | 'minute' = 'second'): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const ms = interval === 'second' ? 1000 : 60_000;
    const id = window.setInterval(() => setNow(new Date()), ms);
    const onVisibility = () => {
      if (!document.hidden) setNow(new Date());
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [interval]);

  return now;
}
