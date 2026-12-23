import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { beatOf, planOf } from '../data/moves';
import { t, td } from '../i18n';
import { play } from '../lib/sound';
import { useCountdown } from '../lib/useCountdown';
import { hush, say, sayCount } from '../lib/voice';
import { useStore } from '../store';

const READY = 5, TURN = 4;
export const SLOW = 0.7;

interface Props {
  name: string;
  reps: string;
  amount: number;
  set: number;
  /** Er staat een venster open. */
  held: boolean;
  spoken: boolean;
  beat: MutableRefObject<(() => void) | undefined>;
  onRun: (on: boolean) => void;
  onDone: (amount: number) => void;
}

/** De figuur doet elke herhaling voor en telt mee. Jij hoeft alleen maar te volgen. */
export function Together({ name, reps, amount, set, held, spoken, beat, onRun, onDone }: Props) {
  const { state, update } = useStore();
  const plan = planOf(name, reps, amount);
  const turn = /per arm/.test(reps) ? 'Wissel van arm' : 'Wissel van been';
  const all = plan.count * plan.rounds;
  const done = useRef(0);
  const [n, setN] = useState(0);
  const [wait, setWait] = useState<'ready' | 'turn' | undefined>('ready');
  const [paused, setPaused] = useState(false);
  const running = !wait && !paused && !held;
  const shown = n ? ((n - 1) % plan.count) + 1 : 0;

  useEffect(() => { onRun(running); }, [running]);
  useEffect(() => () => onRun(false), []);

  beat.current = () => {
    if (!running || done.current >= all) return;
    const now = ++done.current, count = ((now - 1) % plan.count) + 1;
    setN(now);
    if (state.voice) sayCount(count, beatOf(name) / (state.slow ? SLOW : 1), spoken, count === plan.count);
    if (now === all) onDone(amount);
    else if (now === plan.turn) {
      setWait('turn');
      if (state.voice && spoken) say(t(turn), true);
      else play('go');
    }
  };
  const finish = () => {
    const mine = plan.rounds > 1 ? Math.min(plan.count, n) : n;
    onDone(mine - (mine % plan.step));
  };

  return (
    <>
      <p className="number" aria-live="off" role="timer" aria-label={t('Herhalingen')}>
        {wait ? <Wait key={wait} seconds={wait === 'ready' ? READY : TURN} paused={paused || held} spoken={state.voice && spoken} onDone={() => setWait(undefined)} /> : shown}
      </p>
      <p className="goal" aria-live="polite">
        {wait === 'ready' ? t('Maak je klaar') : wait === 'turn' ? t(turn) : t('Doel: {reps}', { reps: amount === planOf(name, reps).count ? td(reps) : String(amount) })}
      </p>
      <div className="pace">
        <button className="bare" aria-pressed={state.voice} onClick={() => { if (state.voice) hush(); update({ voice: !state.voice }); }}>
          {state.voice ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />} {state.voice ? t('Tellen aan') : t('Tellen uit')}
        </button>
        <button className="bare" onClick={() => update({ slow: !state.slow })}>{state.slow ? t('Gewoon tempo') : t('Trager tempo')}</button>
      </div>
      <div className="btn-row">
        <button className="btn big" onClick={finish}>{t('Set {n} klaar', { n: set })}</button>
        <button className="btn primary big" onClick={() => setPaused(!paused)}>{paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />} {paused ? t('Ga verder') : t('Pauze')}</button>
      </div>
    </>
  );
}

function Wait({ seconds, paused, spoken, onDone }: { seconds: number; paused: boolean; spoken: boolean; onDone: () => void }) {
  const { left, running, start, pause } = useCountdown(seconds, true, onDone);
  useEffect(() => { if (paused && running) pause(); else if (!paused && !running && left > 0) start(); }, [paused]);
  useEffect(() => {
    if (paused || left <= 0 || left > 3) return;
    if (spoken) say(String(left));
    else play('count');
  }, [left]);
  return <>{left}</>;
}
