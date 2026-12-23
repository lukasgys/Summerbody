import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HOWTO } from '../data/howto';
import { poses as pictures, type Pose } from '../data/poses';
import { moveOf } from '../data/moves';
import { t } from '../i18n';
import { between, frameOf } from '../lib/body';
import { Figure } from './Figure';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (k: number) => (1 - Math.cos(Math.PI * k)) / 2;

/** De oefening in beweging. Wie liever weinig beweging ziet, start ze zelf. */
export function MovingFigure({ name }: { name: string }) {
  const move = moveOf(name);
  const [playing, setPlaying] = useState(() => !calm());
  const [time, setTime] = useState(0);
  const elapsed = useRef(0);

  useEffect(() => {
    if (!move || !playing) return;
    let last = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      // Het eerste beeld kan een tijd van net voor de start meekrijgen.
      elapsed.current += Math.min(100, Math.max(0, now - last));
      last = now;
      setTime(elapsed.current);
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
    // Een oefening krijgt haar eigen exemplaar, dus alleen afspelen en pauze tellen.
  }, [playing]);

  if (!move) {
    const frames = HOWTO[name] ?? [];
    if (!frames.length) return null;
    const still: Pose = pictures[frames[Math.min(1, frames.length - 1)][0]];
    return <div className="moving"><Figure pose={still} name={name} box={frameOf([still])} /></div>;
  }
  const { poses, go, wait } = move;
  const part = time / (go + wait);
  const index = Math.floor(part) % poses.length;
  const k = Math.min(1, ((part % 1) * (go + wait)) / go);
  const pose = between(poses[index], poses[(index + 1) % poses.length], wait ? ease(k) : k);
  return (
    <div className="moving">
      <Figure pose={pose} name={name} box={frameOf(poses)} />
      <button className="icon-btn" aria-label={playing ? t('Zet de beweging stil') : t('Speel de beweging af')} onClick={() => setPlaying(!playing)}>
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>
    </div>
  );
}
