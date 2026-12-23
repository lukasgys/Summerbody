import { ArrowLeft, ArrowLeftRight, Check, Play } from 'lucide-react';
import { t, td } from '../i18n';
import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ExerciseGuide, ExerciseThumb } from '../components/ExerciseGuide';
import { FeelChoice } from '../components/FeelChoice';
import { MoveWorkout } from '../components/MoveWorkout';
import { RestTimer } from '../components/RestTimer';
import { Muscles } from '../components/Muscles';
import { TimeDialog } from '../components/TimeDialog';
import { SwapDialog } from '../components/SwapDialog';
import { EASIER, swapsFor } from '../data/variants';
import { workouts } from '../data/workouts';
import { useLayer, useReturn } from '../lib/back';
import { play, unlockAudio } from '../lib/sound';
import { trainingOf } from '../lib/level';
import { isCounted, targetOf } from '../lib/log';
import { currentWeek, dayName } from '../lib/program';
import { estimateMinutes } from '../lib/time';
import type { DayKey } from '../lib/types';
import { useStore } from '../store';
import { NotFound } from './Info';

export function WorkoutPage() {
  const params = useParams<{ week?: string; day: string; kind?: string }>();
  const navigate = useNavigate();
  const { state, today, setSets, swapExercise, toggleWorkout } = useStore();
  const [timer, setTimer] = useState<{ id: number; seconds: number; next: string } | null>(null);
  const [guide, setGuide, closeGuide] = useLayer<string>('guide');
  const [swap, setSwap, closeSwap] = useLayer<string>('swap');
  const [timing, openTime, closeTime] = useLayer<boolean>('time');
  const goBack = useReturn();
  const closeTimer = useCallback(() => setTimer(null), []);

  const week = params.week ? Number(params.week) : currentWeek(state.plan, today);
  const validWeek = Number.isInteger(week) && week >= 1 && week <= state.plan.totalWeeks;
  if (!params.day || !Object.hasOwn(workouts, params.day) || (params.kind && !Object.hasOwn(workouts, params.kind)) || !validWeek) return <NotFound />;

  const day = params.day as DayKey;
  const asked = params.kind as DayKey | undefined;
  const { id, kind, level, exercises, completion } = trainingOf(state, week, day, asked);
  const sets = state.sets[id] ?? [];
  const totalSets = exercises.reduce((n, e) => n + e.sets, 0);
  const doneSets = exercises.reduce((n, e, i) => n + Math.min(e.sets, sets[i] ?? 0), 0);
  const done = completion !== undefined;
  const shown = exercises.find((e) => e.name === guide);
  const swapping = exercises.findIndex((e) => e.name === swap);
  const optionsFor = (index: number) => (kind === 'sunday' ? [] : swapsFor(exercises[index], exercises, state.lowImpact));
  const log = state.log[id]?.sets ?? {};
  const active = exercises.findIndex((e, i) => (sets[i] ?? 0) < e.sets);

  const finishSet = (index: number) => {
    unlockAudio();
    const exercise = exercises[index];
    play('set');
    const count = (sets[index] ?? 0) + 1;
    setSets(week, day, index, count, asked, isCounted(exercise.reps) ? targetOf(exercise.reps) : 0);
    const other = exercises.find((e, i) => i !== index && (sets[i] ?? 0) < e.sets);
    const next = count < exercise.sets ? t('{name}, set {n}', { name: td(exercise.name), n: count + 1 }) : other && td(other.name);
    setTimer(next && exercise.rest > 0 ? { id: Date.now(), seconds: exercise.rest, next } : null);
  };

  return (
    <div className="page workout">
      <Link className="back" to="/workouts" onClick={(e) => { e.preventDefault(); goBack('/workouts'); }}><ArrowLeft aria-hidden="true" /> {t('Workouts')}</Link>
      <header>
        <h1>{td(workouts[kind].title)}</h1>
        <p>{t('{day}, week {week}. Ongeveer {min} minuten.', { day: dayName(day), week, min: estimateMinutes(exercises) })}{!done && doneSets === 0 && <>{' '}<button className="text-btn" aria-haspopup="dialog" onClick={() => openTime(true)}>{t('Pas de tijd aan')}</button></>}</p>
        <div className="bar" role="progressbar" aria-label={t('Voortgang van de workout')} aria-valuemin={0} aria-valuemax={totalSets} aria-valuenow={doneSets}>
          <span style={{ width: `${(doneSets / totalSets) * 100}%` }} />
        </div>
        <p className="muted">{t('{n} van {total} sets', { n: doneSets, total: totalSets })}</p>
        {level !== 0 && kind !== 'sunday' && <p className="muted">{level > 0 ? t('Je doet meer herhalingen dan het basisschema.') : t('Je doet minder herhalingen dan het basisschema.')}</p>}
        {!done && <Link className="btn primary wide" to={`/training/${week}/${day}${asked ? `/${asked}` : ''}`} onClick={() => { closeTimer(); unlockAudio(); }}><Play aria-hidden="true" /> {doneSets ? t('Ga verder in trainingsstand') : t('Start de trainingsstand')}</Link>}
        <MoveWorkout week={week} day={day} onMoved={(to) => navigate(`/workout/${week}/${to}`, { replace: true })} />
      </header>

      {done && (
        <div className="finished" role="status">
          <h2>{t('Workout klaar')}</h2>
          <p>{t('Hij staat in je voortgang. Drink een glas water en rek nog even uit.')}</p>
          <FeelChoice completion={completion} />
          <Link className="btn" to="/progress">{t('Bekijk je voortgang')}</Link>
        </div>
      )}

      <p className="muted">{t('Tik op een oefening om te zien hoe je ze uitvoert.')}</p>
      <ol className="exercises">
        {exercises.map((e, i) => {
          const count = Math.min(e.sets, sets[i] ?? 0);
          const ready = count === e.sets;
          return (
            <li key={e.name} className={`${ready ? 'ready' : ''} ${i === active ? 'active' : ''}`}>
              <div className="ex-head">
                <div>
                  <h2><button aria-haspopup="dialog" onClick={() => setGuide(e.name)}>{td(e.name)}</button>{ready && <Check aria-label={t('Klaar')} />}</h2>
                  <p className="ex-meta">
                    {e.sets === 1 ? t('1 keer {reps}', { reps: td(e.reps) }) : t('{n} sets van {reps}', { n: e.sets, reps: td(e.reps) })}
                    {e.rest > 0 && t(', {n} sec rust', { n: e.rest })}
                  </p>
                </div>
                <ExerciseThumb name={e.name} />
              </div>
              <Muscles name={e.name} />
              {EASIER[e.name] && !ready && (
                <details className="easier">
                  <summary>{t('Te zwaar?')}</summary>
                  <p>{td(EASIER[e.name])}</p>
                </details>
              )}
              {!ready && optionsFor(i).length > 0 && <button className="bare swap-link" onClick={() => setSwap(e.name)}><ArrowLeftRight aria-hidden="true" /> {t('Andere oefening')}<span className="sr-only">: {td(e.name)}</span></button>}
              <div className="ex-sets">
                <div className="dots">
                  {Array.from({ length: e.sets }, (_, n) => (
                    <button
                      key={n}
                      className={n < count ? 'on' : ''}
                      aria-pressed={n < count}
                      aria-label={t('{name}, set {n}', { name: td(e.name), n: n + 1 }) + (n < count && log[e.name]?.[n] ? `: ${log[e.name][n]}` : '')}
                      onClick={() => (n < count ? setSets(week, day, i, n, asked) : finishSet(i))}
                    >
                      {(n < count && log[e.name]?.[n]) || n + 1}
                    </button>
                  ))}
                </div>
                {!ready && (
                  <button className={`btn small ${i === active ? 'primary' : ''}`} onClick={() => finishSet(i)}>
                    {t('Set {n} klaar', { n: count + 1 })}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <button className="btn wide" onClick={() => { closeTimer(); toggleWorkout(week, day, asked); }}>
        {done ? t('Maak deze workout weer open') : t('Markeer de hele workout als klaar')}
      </button>
      {shown && <ExerciseGuide exercise={shown} onClose={closeGuide} />}
      {swapping >= 0 && <SwapDialog name={exercises[swapping].name} options={optionsFor(swapping)} onPick={(name) => swapExercise(week, day, swapping, name, asked)} onClose={closeSwap} />}
      {timing && <TimeDialog week={week} day={day} kind={asked} onClose={closeTime} />}
      {timer && <RestTimer key={timer.id} seconds={timer.seconds} next={timer.next} onClose={closeTimer} />}
    </div>
  );
}
