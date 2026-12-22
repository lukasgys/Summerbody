import { useEffect, useRef, useState } from 'react';

/** Telt af op basis van een eindtijd, zodat het ook klopt als het scherm even uit was. */
export function useCountdown(seconds: number, auto: boolean, onDone: () => void) {
  const [total, setTotal] = useState(seconds);
  const [left, setLeft] = useState(seconds * 1000);
  const [end, setEnd] = useState(() => (auto ? Date.now() + seconds * 1000 : null));
  const finish = useRef(onDone);
  finish.current = onDone;

  useEffect(() => {
    if (end === null) return;
    const tick = () => {
      const rest = Math.max(0, end - Date.now());
      setLeft(rest);
      if (rest > 0) return;
      setEnd(null);
      finish.current();
    };
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [end]);

  return {
    total,
    left: Math.ceil(left / 1000),
    running: end !== null,
    start: () => setEnd(Date.now() + left),
    pause: () => setEnd(null),
    extend: (extra: number) => {
      setTotal(total + extra);
      setLeft(left + extra * 1000);
      if (end !== null) setEnd(end + extra * 1000);
    },
  };
}

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
