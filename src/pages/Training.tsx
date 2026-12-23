import { ChevronLeft, ChevronRight, Info, Pause, Play, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { ExerciseGuide } from '../components/ExerciseGuide';
import { FeelChoice } from '../components/FeelChoice';
import { MovingFigure } from '../components/MovingFigure';
import { signal, unlockAudio } from '../components/RestTimer';
import { workouts } from '../data/workouts';
import { t, td } from '../i18n';
import { useLayer, useReturn } from '../lib/back';
import { secondsOf, trainingOf } from '../lib/level';
import type { DayKey, Exercise } from '../lib/types';
import { useAwake } from '../lib/useAwake';
import { clock, useCountdown } from '../lib/useCountdown';
import { useStore } from '../store';

const PREPARE = 5;

/** Eén oefening tegelijk, groot in beeld, zodat je de telefoon op de grond kunt leggen. */
export function TrainingPage() {
  const params = useParams<{ week: string; day: string; kind?: string }>();
  const { state, setSets } = useStore();
  const [chosen, setChosen] = useState<number>();
  const [rest, setRest] = useState<{ id: number; seconds: number }>();
  const [guide, openGuide, closeGuide] = useLayer<boolean>('guide');
  const goBack = useReturn();
  const heading = useRef<HTMLHeadingElement>(null);
  useAwake();

  const week = Number(params.week);
  const valid = Number.isInteger(week) && week >= 1 && week <= state.plan.totalWeeks && Object.hasOwn(workouts, params.day!) && (!params.kind || Object.hasOwn(workouts, params.kind));
  const day = params.day as DayKey;
  const training = valid && state.setupDone ? trainingOf(state, week, day, params.kind as DayKey | undefined) : undefined;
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

  const back = `/workout/${week}/${day}${params.kind ? `/${params.kind}` : ''}`;
  const total = exercises.reduce((n, e) => n + e.sets, 0);
  const done = exercises.reduce((n, e, i) => n + Math.min(e.sets, sets[i] ?? 0), 0);
  const count = Math.min(exercise.sets, sets[index] ?? 0);
  const seconds = secondsOf(exercise.reps);

  const finishSet = () => {
    unlockAudio();
    setSets(week, day, index, count + 1, params.kind as DayKey | undefined);
    const more = count + 1 < exercise.sets;
    // Zoek na de laatste set verder vanaf hier, en begin dan weer vooraan.
    const order = [...exercises.keys()].map((i) => (index + 1 + i) % exercises.length);
    const next = more ? index : order.find((i) => i !== index && !isReady(exercises[i], i));
    if (next === undefined) return;
    setChosen(next);
    if (exercise.rest > 0) setRest({ id: Date.now(), seconds: exercise.rest });
  };
  const go = (step: number) => {
    setRest(undefined);
    setChosen((index + step + exercises.length) % exercises.length);
  };

  return (
    <main className="training">
      <header>
        <Link className="icon-btn" to={back} onClick={(e) => { e.preventDefault(); goBack(back); }} aria-label={t('Stop en ga terug naar het overzicht')}><X aria-hidden="true" /></Link>
        <div>
          <p>{td(workouts[training.kind].title)}</p>
          <div className="bar" role="progressbar" aria-label={t('Voortgang van de workout')} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}><span style={{ width: `${(done / total) * 100}%` }} /></div>
        </div>
      </header>

      {finished ? (
        <section className="training-end">
          <h1 ref={heading} tabIndex={-1}>{t('Workout klaar')}</h1>
          <p>{t('Hij staat in je voortgang. Drink een glas water en rek nog even uit.')}</p>
          {training.completion && <FeelChoice completion={training.completion} />}
          <Link className="btn primary wide" to="/" onClick={(e) => { e.preventDefault(); goBack('/'); }}>{t('Terug naar vandaag')}</Link>
        </section>
      ) : rest ? (
        <Rest key={rest.id} seconds={rest.seconds} heading={heading} onDone={() => setRest(undefined)}>
          <p>{t('Daarna: {next}', { next: td(exercise.name) })}</p>
          <p className="muted">{t('Set {n} van {total}, {reps}', { n: count + 1, total: exercise.sets, reps: td(exercise.reps) })}</p>
          <MovingFigure key={exercise.name} name={exercise.name} />
        </Rest>
      ) : (
        <section>
          <MovingFigure key={exercise.name} name={exercise.name} />
          <div className="training-name">
            <h1 ref={heading} tabIndex={-1}>{td(exercise.name)}</h1>
            <button className="icon-btn" aria-label={t('Uitleg bij {name}', { name: td(exercise.name) })} onClick={() => openGuide(true)}><Info aria-hidden="true" /></button>
          </div>
          <p className="muted">{count < exercise.sets ? t('Set {n} van {total}', { n: count + 1, total: exercise.sets }) : t('Klaar')}</p>
          <p className="training-reps">{td(exercise.reps)}</p>
          <p className="muted">{td(exercise.tip)}.</p>
          {count >= exercise.sets ? null : seconds ? (
            <Hold key={`${index}-${count}`} seconds={seconds} prepare={/sec/.test(exercise.reps) ? PREPARE : 0} turn={/per richting/.test(exercise.reps)} onDone={finishSet} />
          ) : (
            <button className="btn primary wide big" onClick={finishSet}>{t('Set {n} klaar', { n: count + 1 })}</button>
          )}
        </section>
      )}

      {!finished && (
        <nav aria-label={t('Oefeningen')}>
          <button className="icon-btn" aria-label={t('Vorige oefening')} onClick={() => go(-1)}><ChevronLeft aria-hidden="true" /></button>
          <span>{t('Oefening {n} van {total}', { n: index + 1, total: exercises.length })}</span>
          <button className="icon-btn" aria-label={t('Volgende oefening')} onClick={() => go(1)}><ChevronRight aria-hidden="true" /></button>
        </nav>
      )}
      {guide && <ExerciseGuide exercise={exercise} onClose={closeGuide} />}
    </main>
  );
}

function Rest({ seconds, heading, onDone, children }: { seconds: number; heading: React.RefObject<HTMLHeadingElement>; onDone: () => void; children: React.ReactNode }) {
  const { left, total, extend } = useCountdown(seconds, true, () => { signal(); onDone(); });
  return (
    <section className="training-rest">
      <h1 ref={heading} tabIndex={-1}>{t('Rust')}</h1>
      <p className="countdown" role="timer" aria-label={t('Rusttijd')}>{clock(left)}</p>
      <div className="bar" aria-hidden="true"><span style={{ width: `${(left / total) * 100}%` }} /></div>
      <div className="btn-row">
        <button className="btn" onClick={() => extend(15)}><Plus aria-hidden="true" /> {t('15 seconden')}</button>
        <button className="btn primary" onClick={onDone}>{t('Rust overslaan')}</button>
      </div>
      {children}
    </section>
  );
}

function Hold({ seconds, prepare, turn, onDone }: { seconds: number; prepare: number; turn: boolean; onDone: () => void }) {
  const { left, running, start, pause } = useCountdown(seconds + prepare, false, () => { signal(); onDone(); });
  const touched = running || left < seconds + prepare;
  const preparing = touched && left > seconds;
  const half = turn && left <= seconds / 2;
  const shown = preparing ? left - seconds : Math.min(left, seconds);

  // Een signaal bij de start en halverwege, want tijdens een plank kijk je niet naar je scherm.
  const begun = touched && !preparing;
  useEffect(() => { if (begun && prepare) signal(); }, [begun, prepare]);
  useEffect(() => { if (half) signal(); }, [half]);

  return (
    <div className="hold">
      <p className="countdown" role="timer" aria-label={t('Tijd voor deze set')}>{clock(shown)}</p>
      <p aria-live="polite">{preparing ? t('Maak je klaar') : half ? t('Wissel van richting') : begun && running ? t('Hou vol') : ''}</p>
      <div className="btn-row">
        <button className="btn" onClick={onDone}>{t('Set klaar')}</button>
        <button className="btn primary" onClick={() => { unlockAudio(); if (running) pause(); else start(); }}>
          {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />} {running ? t('Pauze') : touched ? t('Ga verder') : t('Start de tijd')}
        </button>
      </div>
    </div>
  );
}
