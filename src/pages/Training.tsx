import { ArrowLeftRight, Hand, Info, Minus, Pause, Play, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { ExerciseGuide } from '../components/ExerciseGuide';
import { MovingFigure } from '../components/MovingFigure';
import { MuscleMap } from '../components/MuscleMap';
import { Muscles } from '../components/Muscles';
import { play, unlockAudio } from '../lib/sound';
import { Sun } from '../components/Scene';
import { SwapDialog } from '../components/SwapDialog';
import { SLOW, Together } from '../components/Together';
import { TrainingEnd } from '../components/TrainingEnd';
import { moveOf } from '../data/moves';
import { workOf } from '../data/muscles';
import { swapsFor } from '../data/variants';
import { workouts } from '../data/workouts';
import { t, td, type Key } from '../i18n';
import { useLayer, useLeave } from '../lib/back';
import { trainingOf } from '../lib/level';
import { secondsOf } from '../lib/time';
import { bestOf, isCounted, isTimed, MAX_GAP, previous, stepOf, targetOf } from '../lib/log';
import type { DayKey, Exercise } from '../lib/types';
import { useAwake } from '../lib/useAwake';
import { clock, useCountdown } from '../lib/useCountdown';
import { hasVoice, hush, say } from '../lib/voice';
import { useStore } from '../store';

const PREPARE = 5;

/** Eén oefening tegelijk, groot in beeld, zodat je de telefoon op de grond kunt leggen. */
export function TrainingPage() {
  const params = useParams<{ week: string; day: string; kind?: string }>();
  const { state, setSets, swapExercise, setShort } = useStore();
  const [chosen, setChosen] = useState<number>();
  const [rest, setRest] = useState<{ id: number; seconds: number }>();
  const [guide, openGuide, closeGuide] = useLayer<boolean>('guide');
  const [swap, openSwap, closeSwap] = useLayer<boolean>('swap');
  const [since, setSince] = useState(() => Date.now());
  // Samen trainen: de figuur telt, en na elke rust begint de volgende set vanzelf.
  const [together, setTogether] = useState<{ amount?: number }>();
  const [run, setRun] = useState(false);
  const [spoken, setSpoken] = useState(true);
  const beat = useRef<() => void>();
  const leave = useLeave();
  const heading = useRef<HTMLHeadingElement>(null);
  const touch = useRef<{ x: number; y: number }>();
  useAwake();
  const speech = useRef<number>();
  useEffect(() => () => { clearTimeout(speech.current); hush(); }, []);

  const week = Number(params.week);
  const valid = Number.isInteger(week) && week >= 1 && week <= state.plan.totalWeeks && Object.hasOwn(workouts, params.day!) && (!params.kind || Object.hasOwn(workouts, params.kind));
  const day = params.day as DayKey, asked = params.kind as DayKey | undefined;
  const training = valid && state.setupDone ? trainingOf(state, week, day, asked) : undefined;
  const sets = (training && state.sets[training.id]) ?? [];
  const exercises = training?.exercises ?? [];
  const isReady = (e: Exercise, i: number) => (sets[i] ?? 0) >= e.sets;
  const first = exercises.findIndex((e, i) => !isReady(e, i));
  const index = chosen ?? Math.max(0, first);
  const exercise = exercises[index];
  const finished = first === -1;

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus();
  }, [index, finished, rest === undefined]);

  if (!training) return <Navigate to={state.setupDone ? '/workouts' : '/setup'} replace />;
  if (finished) return <TrainingEnd week={week} training={training} heading={heading} onMore={() => { setChosen(undefined); setRest(undefined); setSince(Date.now()); setShort(week, day, false); }} />;

  const back = `/workout/${week}/${day}${asked ? `/${asked}` : ''}`;
  const total = exercises.reduce((n, e) => n + e.sets, 0);
  const done = exercises.reduce((n, e, i) => n + Math.min(e.sets, sets[i] ?? 0), 0);
  const count = Math.min(exercise.sets, sets[index] ?? 0);
  const follows = !!together && !rest && count < exercise.sets && !secondsOf(exercise.reps) && !!moveOf(exercise.name);
  const seconds = secondsOf(exercise.reps);
  const { main, help } = workOf(exercise.name);
  const options = training.kind === 'sunday' ? [] : swapsFor(exercise, exercises, state.lowImpact);
  const logged = (state.log[training.id]?.sets[exercise.name] ?? []).filter(Boolean);

  const finishSet = (amount: number) => {
    unlockAudio();
    setSets(week, day, index, count + 1, asked, amount, (Date.now() - since) / 1000);
    setSince(Date.now());
    const more = count + 1 < exercise.sets;
    // Zoek na de laatste set verder vanaf hier, en begin dan weer vooraan.
    const order = [...exercises.keys()].map((i) => (index + 1 + i) % exercises.length);
    const next = more ? index : order.find((i) => i !== index && !isReady(exercises[i], i));
    const talk = together && state.voice && spoken;
    // Het einde heeft zijn eigen klank, zie TrainingEnd. De stem wacht tot die voorbij is.
    const after = (text: string, ms: number) => { if (talk) speech.current = window.setTimeout(() => say(text, true), state.sound ? ms : 0); };
    if (next === undefined) return after(t('Sterk gedaan'), 1500);
    const best = bestOf(state, exercise.name);
    const better = best > 0 && amount > best;
    play(better ? 'record' : 'set');
    setChosen(next);
    if (together) setTogether({});
    if (exercise.rest > 0) setRest({ id: Date.now(), seconds: exercise.rest });
    after(`${exercise.rest > 0 ? t('Goed zo. {n} seconden rust.', { n: exercise.rest }) : t('Goed zo.')}${more ? '' : ` ${t('Daarna: {next}', { next: td(exercises[next].name) })}`}`, better ? 700 : 350);
  };
  const startTogether = (amount: number) => {
    unlockAudio();
    setTogether({ amount });
    if (state.voice) void hasVoice().then((yes) => { setSpoken(yes); if (yes) say(td(exercise.name)); });
  };
  const stopTogether = () => { setTogether(undefined); hush(); };
  const show = (i: number) => {
    setRest(undefined);
    stopTogether();
    setChosen((i + exercises.length) % exercises.length);
  };
  const swipe = (e: React.TouchEvent) => {
    const from = touch.current, to = e.changedTouches[0];
    touch.current = undefined;
    if (!from || guide || swap) return;
    const dx = to.clientX - from.x, dy = to.clientY - from.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) show(index + (dx < 0 ? 1 : -1));
  };

  return (
    <main
      className="training" data-theme="dark"
      onTouchStart={(e) => { touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : undefined; }}
      onTouchEnd={swipe}
    >
      <header>
        <button className="bare" onClick={() => leave(back)} aria-label={t('Stop en ga terug')}><X aria-hidden="true" /></button>
        <nav className="segments" aria-label={t('Oefeningen')}>
          {exercises.map((e, i) => (
            <button
              key={e.name} style={{ flex: e.sets }} aria-current={i === index ? 'step' : undefined}
              aria-label={t('Oefening {n} van {total}: {name}, {done} van {sets} sets', { n: i + 1, total: exercises.length, name: td(e.name), done: Math.min(e.sets, sets[i] ?? 0), sets: e.sets })}
              onClick={() => show(i)}
            >
              <span><i style={{ width: `${(Math.min(e.sets, sets[i] ?? 0) / e.sets) * 100}%` }} /></span>
            </button>
          ))}
        </nav>
        <Elapsed key={since} before={state.log[training.id]?.time ?? 0} since={since} />
      </header>

      <section className="stage">
        <svg className="stage-sky" viewBox="0 0 390 362" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><Sun x={116} y={362 - (done / total) * 100} r={72} /></svg>
        <div className="stage-text">
          <div>
            <h1 ref={heading} tabIndex={-1}>{rest ? t('Rust') : td(exercise.name)}</h1>
            {rest ? <p>{t('Daarna: {next}', { next: td(exercise.name) })}</p> : <Muscles name={exercise.name} />}
          </div>
          {main.length > 0 && <MuscleMap main={main} help={help} />}
        </div>
        <MovingFigure key={follows ? `${exercise.name}-${count}` : exercise.name} name={exercise.name} pace={follows ? { run, rate: state.slow ? SLOW : 1, onBeat: () => beat.current?.() } : undefined} />
      </section>

      {rest ? (
        <Rest key={rest.id} seconds={rest.seconds} onDone={() => setRest(undefined)}>
          {t('Set {n} van {total}, {reps}', { n: count + 1, total: exercise.sets, reps: td(exercise.reps) })}
        </Rest>
      ) : (
        <section className="work">
          <div className="work-line">
            <strong>{count < exercise.sets ? t('Set {n} van {total}', { n: count + 1, total: exercise.sets }) : t('Klaar')}</strong>
            <Previous amount={count < exercise.sets ? previous(state, training.id, exercise.name, count) : undefined} timed={isTimed(exercise.reps)} />
          </div>
          {count >= exercise.sets ? (
            <p className="work-done">{logged.length ? logged.join(', ') : t('Alle sets zijn gedaan.')}</p>
          ) : seconds ? (
            <Hold
              key={`${exercise.name}-${count}`} seconds={seconds} prepare={isTimed(exercise.reps) ? PREPARE : 0} turn={/per richting/.test(exercise.reps) ? 'Wissel van richting' : exercise.name === 'Plank op één been' ? 'Wissel van been' : undefined}
              goal={td(exercise.reps)} auto={!!together && isTimed(exercise.reps)} spoken={!!together && state.voice && spoken} onDone={(held) => finishSet(isCounted(exercise.reps) ? (held ?? targetOf(exercise.reps)) : 0)}
            />
          ) : follows ? (
            <Together
              key={`${exercise.name}-${count}`} name={exercise.name} reps={exercise.reps} amount={together?.amount ?? targetOf(exercise.reps)} set={count + 1}
              held={!!guide || !!swap} spoken={spoken} beat={beat} onRun={setRun} onDone={finishSet}
            />
          ) : (
            <Count key={`${exercise.name}-${count}`} reps={exercise.reps} set={count + 1} onDone={finishSet} onTogether={moveOf(exercise.name) && startTogether} />
          )}
          {follows && state.voice && !spoken && <p className="muted no-voice">{t('Dit toestel heeft geen stem in jouw taal. Je hoort een tik bij elke herhaling.')}</p>}
        </section>
      )}

      {!rest && (
        <footer>
          {together ? <button className="bare" onClick={stopTogether}><Hand aria-hidden="true" /> {t('Zelf tellen')}</button> : options.length > 0 && count < exercise.sets && <button className="bare" onClick={() => openSwap(true)}><ArrowLeftRight aria-hidden="true" /> {t('Andere oefening')}</button>}
          <button className="bare" onClick={() => openGuide(true)}><Info aria-hidden="true" /> {t('Uitleg')}<span className="sr-only">: {td(exercise.name)}</span></button>
        </footer>
      )}
      {guide && <ExerciseGuide exercise={exercise} onClose={closeGuide} />}
      {swap && <SwapDialog name={exercise.name} options={options} onPick={(name) => { setChosen(index); swapExercise(week, day, index, name, asked); }} onClose={closeSwap} />}
    </main>
  );
}

/** Hoelang je bezig bent. Een lange pauze telt niet mee. */
function Elapsed({ before, since }: { before: number; since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="elapsed"><span className="sr-only">{t('Tijd')}: </span>{clock(Math.round(before + Math.min(MAX_GAP, Math.max(0, (now - since) / 1000))))}</span>;
}

function Previous({ amount, timed }: { amount?: number; timed: boolean }) {
  if (!amount) return null;
  return <span>{timed ? t('Vorige keer {n} sec', { n: amount }) : t('Vorige keer {n}', { n: amount })}</span>;
}

/** Vul in hoeveel je er echt deed. */
function Count({ reps, set, onDone, onTogether }: { reps: string; set: number; onDone: (amount: number) => void; onTogether?: (amount: number) => void }) {
  const [amount, setAmount] = useState(() => targetOf(reps));
  const step = stepOf(reps);
  return (
    <>
      <div className="count">
        <button className="round" aria-label={t('Eén minder')} disabled={amount <= step} onClick={() => setAmount(amount - step)}><Minus aria-hidden="true" /></button>
        <output className="number" aria-live="polite">{amount}</output>
        <button className="round" aria-label={t('Eén meer')} disabled={amount >= 500} onClick={() => setAmount(amount + step)}><Plus aria-hidden="true" /></button>
      </div>
      <p className="goal">{t('Doel: {reps}', { reps: td(reps) })}</p>
      <div className="btn-row">
        {onTogether && <button className="btn big" onClick={() => onTogether(amount)}><Play aria-hidden="true" /> {t('Samen doen')}</button>}
        <button className="btn primary big" onClick={() => onDone(amount)}>{t('Set {n} klaar', { n: set })}</button>
      </div>
    </>
  );
}

function Rest({ seconds, onDone, children }: { seconds: number; onDone: () => void; children: React.ReactNode }) {
  const { left, total, extend } = useCountdown(seconds, true, () => { play('go'); onDone(); });
  useEffect(() => { if (left > 0 && left <= 3) play('count'); }, [left]);
  return (
    <section className="work">
      <div className="work-line"><strong>{children}</strong></div>
      <p className="number countdown" role="timer" aria-label={t('Rusttijd')}>{clock(left)}</p>
      <div className="bar" aria-hidden="true"><span style={{ width: `${(left / total) * 100}%` }} /></div>
      <div className="btn-row">
        <button className="btn big" onClick={() => extend(15)}><Plus aria-hidden="true" /> {t('15 seconden')}</button>
        <button className="btn primary big" onClick={onDone}>{t('Rust overslaan')}</button>
      </div>
    </section>
  );
}

/** Een oefening op tijd. Geeft terug hoeveel seconden je het volhield, of niets als de klok niet liep. */
function Hold({ seconds, prepare, turn, goal, auto, spoken, onDone }: { seconds: number; prepare: number; turn?: Key; goal: string; auto: boolean; spoken: boolean; onDone: (held?: number) => void }) {
  const { left, running, start, pause } = useCountdown(seconds + prepare, auto, () => onDone(seconds));
  const touched = running || left < seconds + prepare;
  const preparing = touched && left > seconds;
  const half = !!turn && left <= seconds / 2;
  const shown = preparing ? left - seconds : Math.min(left, seconds);

  // Een signaal bij de start en halverwege, want tijdens een plank kijk je niet naar je scherm.
  const begun = touched && !preparing;
  useEffect(() => { if (begun && prepare) play('go'); }, [begun, prepare]);
  useEffect(() => { if (half) play('go'); }, [half]);
  useEffect(() => {
    if (!running) return;
    if (shown <= 3 && shown > 0) { if (spoken) say(String(shown)); else play('count'); }
    else if (!spoken) return;
    else if (!preparing && turn && half && left === Math.floor(seconds / 2)) say(t(turn));
    else if (!preparing && shown === 10 && seconds > 20) say(t('Nog 10 seconden'));
  }, [shown]);

  return (
    <>
      <p className="number countdown" role="timer" aria-label={t('Tijd voor deze set')}>{clock(shown)}</p>
      <p className="goal" aria-live="polite">{preparing ? t('Maak je klaar') : turn && half ? t(turn) : begun && running ? t('Hou vol') : t('Doel: {reps}', { reps: goal })}</p>
      <div className="btn-row">
        <button className="btn big" onClick={() => onDone(begun ? seconds - left : undefined)}>{t('Set klaar')}</button>
        <button className="btn primary big" onClick={() => { unlockAudio(); if (running) pause(); else start(); }}>
          {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />} {running ? t('Pauze') : touched ? t('Ga verder') : t('Start de tijd')}
        </button>
      </div>
    </>
  );
}
