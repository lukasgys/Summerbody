import { Pause, Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { HOWTO } from '../data/howto';
import { poses as pictures, type Pose } from '../data/poses';
import { beatOf, momentOf, moveOf } from '../data/moves';
import { t } from '../i18n';
import { between, frameOf } from '../lib/body';
import { Figure } from './Figure';

/** Zoveel milliseconden tussen twee beelden: vloeiend genoeg, en het spaart de batterij. */
const STEP = 1000 / 30;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface Pace {
  run: boolean;
  rate: number;
  /** Aan het einde van elke herhaling. */
  onBeat: () => void;
}

/** De oefening in beweging. Met `pace` bepaalt het trainingsscherm wanneer ze loopt. Wie liever weinig beweging ziet, start ze zelf. */
export function MovingFigure({ name, pace }: { name: string; pace?: Pace }) {
  const move = moveOf(name);
  const [free, setPlaying] = useState(() => !calm());
  const playing = pace ? pace.run : free;
  const follow = useRef(pace);
  follow.current = pace;
  // Alleen een nieuw beeld als de figuur echt beweegt: staat ze even stil, dan rust de telefoon ook.
  const [moment, setMoment] = useState(() => (move ? momentOf(move, 0) : undefined));
  const elapsed = useRef(0);
  const holder = useRef<HTMLDivElement>(null);
  const box = useMemo(() => move && frameOf(move.map((s) => s.pose)), [move]);

  useEffect(() => {
    if (!move || !playing) return;
    let last = performance.now(), id = 0;
    const tick = (now: number) => {
      id = requestAnimationFrame(tick);
      // Een kleine marge, anders valt op een scherm van 60 beelden per seconde soms een beeld weg.
      if (now - last < STEP - 4) return;
      const beat = beatOf(name), before = Math.floor(elapsed.current / beat);
      elapsed.current += Math.min(100, now - last) * (follow.current?.rate ?? 1);
      last = now;
      if (Math.floor(elapsed.current / beat) > before) follow.current?.onBeat();
      const next = momentOf(move, elapsed.current);
      setMoment((old) => (old && old[0] === next[0] && old[1] === next[1] && old[2] === next[2] ? old : next));
    };
    const start = () => { last = performance.now(); cancelAnimationFrame(id); id = requestAnimationFrame(tick); };
    // Wie samen traint, telt door. Anders is er buiten beeld niets te tekenen.
    if (follow.current) { start(); return () => cancelAnimationFrame(id); }
    const seen = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : cancelAnimationFrame(id)));
    seen.observe(holder.current!);
    return () => { seen.disconnect(); cancelAnimationFrame(id); };
    // Een oefening krijgt haar eigen exemplaar, dus alleen afspelen en pauze tellen.
  }, [playing]);

  if (!move || !moment) {
    const frames = HOWTO[name] ?? [];
    if (!frames.length) return null;
    const still: Pose = pictures[frames[Math.min(1, frames.length - 1)][0]];
    return <div className="moving"><Figure pose={still} name={name} box={frameOf([still])} /></div>;
  }
  return (
    <div className="moving" ref={holder}>
      <Figure pose={between(...moment)} name={name} box={box} />
      {!pace && <button className="icon-btn" aria-label={playing ? t('Zet de beweging stil') : t('Speel de beweging af')} onClick={() => setPlaying(!playing)}>
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>}
    </div>
  );
}
