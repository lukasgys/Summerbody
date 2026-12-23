import { Minus, Play, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router';
import { MovingFigure } from '../components/MovingFigure';
import { Sun } from '../components/Scene';
import { t, type Key } from '../i18n';
import { useLeave } from '../lib/back';
import { challengeOf, type Challenge } from '../lib/challenge';
import { play, unlockAudio } from '../lib/sound';
import type { ChallengeId } from '../lib/types';
import { useAwake } from '../lib/useAwake';
import { clock, useCountdown } from '../lib/useCountdown';
import { useStore } from '../store';

export const CHALLENGE_TEXT: Record<ChallengeId, { title: Key; how: Key }> = {
  squats: { title: 'Squats in één minuut', how: 'Hoeveel squats doe jij in 60 seconden? Zak telkens tot je knieën een rechte hoek maken.' },
  pushups: { title: 'Push-ups in één minuut', how: 'Hoeveel push-ups doe jij in 60 seconden? Op je knieën mag ook, als je het elke week zo doet.' },
  plank: { title: 'Zo lang mogelijk plank', how: 'Hoelang hou jij je lichaam recht? Stop zodra je heupen zakken.' },
  climbers: { title: 'Mountain climbers in één minuut', how: 'Hoe vaak breng jij een knie naar je borst in 60 seconden? Elke knie telt.' },
};

type Stage = 'intro' | 'ready' | 'run' | 'count' | 'result';
const READY = 5;

/** Eén uitdaging, vier weken lang. Je neemt het alleen op tegen jezelf. */
export function ChallengePage() {
  const { state, today, addAttempt } = useStore();
  const [stage, setStage] = useState<Stage>('intro');
  const [result, setResult] = useState<{ count: number; before?: number }>();
  const leave = useLeave();
  const heading = useRef<HTMLHeadingElement>(null);
  useAwake();
  useEffect(() => { window.scrollTo(0, 0); heading.current?.focus(); }, [stage]);
  // Wie om middernacht bezig is, houdt de uitdaging waaraan hij begon.
  const [begun] = useState(today);
  const { challenge, week, weeks, best } = challengeOf(state, begun);
  if (!state.setupDone) return <Navigate to="/setup" replace />;

  const name = state.lowImpact && challenge.soft ? challenge.soft : challenge.name;
  const text = CHALLENGE_TEXT[challenge.id];
  const save = (count: number) => {
    unlockAudio();
    setResult({ count, before: best });
    addAttempt({ week, id: challenge.id, count });
    play(best && count > best ? 'record' : 'finish');
    setStage('result');
  };
  const begin = () => { unlockAudio(); setStage('ready'); };
  const size = (n: number) => (challenge.seconds ? String(n) : clock(n));

  return (
    <main className="training challenge" data-theme="dark">
      <header>
        <button className="bare" onClick={() => leave('/workouts')} aria-label={t('Stop en ga terug')}><X aria-hidden="true" /></button>
        <strong>{t('Uitdaging van de week')}</strong>
      </header>
      <section className="stage">
        <svg className="stage-sky" viewBox="0 0 390 362" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><Sun x={116} y={250} r={72} /></svg>
        <div className="stage-text"><h1 ref={heading} tabIndex={-1}>{t(text.title)}</h1></div>
        <MovingFigure name={name} />
      </section>

      {stage === 'intro' && (
        <section className="work">
          <p>{t(text.how)}</p>
          <Weeks weeks={weeks} week={week} size={size} />
          <button className="btn primary big wide" onClick={begin}><Play aria-hidden="true" /> {t('Start')}</button>
        </section>
      )}
      {stage === 'ready' && <Ready onDone={() => { play('go'); setStage('run'); }} />}
      {stage === 'run' && (challenge.seconds
        ? <Minute challenge={challenge} onDone={() => { play('finish'); setStage('count'); }} />
        : <Stopwatch onDone={save} />)}
      {stage === 'count' && <Enter first={best ?? 20} onDone={save} />}
      {stage === 'result' && result && (
        <section className="work">
          <p className="number">{size(result.count)}</p>
          <p className="goal" role="status">
            {!result.before ? t('Je eerste poging staat. Volgende week kun je jezelf verslaan.')
              : result.count > result.before ? t('Je nieuwe beste. Het was {n}.', { n: size(result.before) })
                : result.count === result.before ? t('Even goed als je beste.') : t('Je beste blijft {n}.', { n: size(result.before) })}
          </p>
          <Weeks weeks={weeks} week={week} size={size} />
          <div className="btn-row">
            <button className="btn big" onClick={begin}>{t('Nog een keer')}</button>
            <button className="btn primary big" onClick={() => leave('/workouts')}>{t('Klaar')}</button>
          </div>
        </section>
      )}
    </main>
  );
}

/** De vier weken naast elkaar, met de hoogte van je beste poging. */
function Weeks({ weeks, week, size }: { weeks: { week: string; count?: number }[]; week: string; size: (n: number) => string }) {
  const most = Math.max(1, ...weeks.map((w) => w.count ?? 0));
  return (
    <ol className="challenge-weeks">
      {weeks.map((w, i) => (
        <li key={w.week} className={w.week === week ? 'now' : ''}>
          <strong>{w.count ? size(w.count) : ''}{!w.count && <span className="sr-only">{t('nog niets')}</span>}</strong>
          <span className="challenge-bar"><i style={{ height: `${((w.count ?? 0) / most) * 100}%` }} /></span>
          <small>{w.week === week ? t('Deze week') : t('Week {week}', { week: i + 1 })}</small>
        </li>
      ))}
    </ol>
  );
}

function Ready({ onDone }: { onDone: () => void }) {
  const { left } = useCountdown(READY, true, onDone);
  useEffect(() => { if (left > 0 && left <= 3) play('count'); }, [left]);
  return <section className="work"><p className="number" role="timer">{left}</p><p className="goal">{t('Maak je klaar')}</p></section>;
}

function Minute({ challenge, onDone }: { challenge: Challenge; onDone: () => void }) {
  const total = challenge.seconds!;
  const { left } = useCountdown(total, true, onDone);
  useEffect(() => { if (left > 0 && left <= 3) play('count'); }, [left]);
  return (
    <section className="work">
      <p className="number countdown" role="timer" aria-label={t('Tijd')}>{clock(left)}</p>
      <div className="bar" aria-hidden="true"><span style={{ width: `${(left / total) * 100}%` }} /></div>
      <p className="goal">{t('Tel hardop mee, dan vul je straks je aantal in.')}</p>
    </section>
  );
}

function Stopwatch({ onDone }: { onDone: (seconds: number) => void }) {
  const [start] = useState(() => Date.now());
  const [now, setNow] = useState(start);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 200); return () => clearInterval(id); }, []);
  const seconds = Math.floor((now - start) / 1000);
  return (
    <section className="work">
      <p className="number countdown" role="timer" aria-label={t('Tijd')}>{clock(seconds)}</p>
      <p className="goal">{t('Hou vol')}</p>
      <button className="btn primary big wide" disabled={seconds < 1} onClick={() => onDone(Math.floor((Date.now() - start) / 1000))}>{t('Stop de tijd')}</button>
    </section>
  );
}

function Enter({ first, onDone }: { first: number; onDone: (count: number) => void }) {
  const [text, setText] = useState(String(first));
  const n = Math.min(500, Math.max(0, Math.round(Number(text)) || 0));
  return (
    <form className="work" onSubmit={(e) => { e.preventDefault(); if (n) onDone(n); }}>
      <div className="count">
        <button type="button" className="round" aria-label={t('Eén minder')} disabled={n <= 1} onClick={() => setText(String(n - 1))}><Minus aria-hidden="true" /></button>
        <input className="number" type="number" inputMode="numeric" min={1} max={500} aria-label={t('Hoeveel deed je er?')} value={text} onFocus={(e) => e.target.select()} onChange={(e) => setText(e.target.value)} />
        <button type="button" className="round" aria-label={t('Eén meer')} disabled={n >= 500} onClick={() => setText(String(n + 1))}><Plus aria-hidden="true" /></button>
      </div>
      <p className="goal">{t('Hoeveel deed je er? Tik op het getal om het zelf in te vullen.')}</p>
      <button className="btn primary big wide" disabled={!n}>{t('Bewaar')}</button>
    </form>
  );
}
