import { TOP } from '../data/ladder';

/** Vijf treden, telkens iets hoger. Oranje is waar je nu staat. */
export function Rungs({ now, top = now, fresh }: { now: number; top?: number; fresh?: boolean }) {
  return (
    <span className="rungs" aria-hidden="true">
      {Array.from({ length: TOP }, (_, i) => <i key={i} className={`${i + 1 === now ? 'now' : i < top ? 'got' : ''}${fresh && i + 1 === now ? ' fresh' : ''}`} />)}
    </span>
  );
}
