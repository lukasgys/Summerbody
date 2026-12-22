import { ArrowLeft, Check } from 'lucide-react';
import { t, td } from '../i18n';
import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ExerciseGuide, ExerciseThumb } from '../components/ExerciseGuide';
import { RestTimer, unlockAudio } from '../components/RestTimer';
import { applyImpact, EASIER } from '../data/variants';
import { workouts } from '../data/workouts';
import { currentWeek, dayName, estimateMinutes, exercisesFor, isDone, workoutId } from '../lib/program';
import type { DayKey, Exercise } from '../lib/types';
import { useStore } from '../store';
import { NotFound } from './Info';

export function WorkoutPage() {
  const params = useParams<{ week?: string; day: string }>();
  const { state, today, setSets, toggleWorkout } = useStore();
  const [timer, setTimer] = useState<{ id: number; seconds: number; next: string } | null>(null);
  const [guide, setGuide] = useState<Exercise | null>(null);
  const closeTimer = useCallback(() => setTimer(null), []);

  const week = params.week ? Number(params.week) : currentWeek(state.plan, today);
  const validWeek = Number.isInteger(week) && week >= 1 && week <= state.plan.totalWeeks;
  if (!params.day || !Object.hasOwn(workouts, params.day) || !validWeek) return <NotFound />;

  const day = params.day as DayKey;
  const exercises = applyImpact(exercisesFor(day, week, state.plan.totalWeeks), state.lowImpact);
  const sets = state.sets[workoutId(week, day)] ?? [];
  const totalSets = exercises.reduce((n, e) => n + e.sets, 0);
  const doneSets = exercises.reduce((n, e, i) => n + Math.min(e.sets, sets[i] ?? 0), 0);
  const done = isDone(state.completions, week, day);
  const active = exercises.findIndex((e, i) => (sets[i] ?? 0) < e.sets);

  const finishSet = (index: number) => {
    unlockAudio();
    const exercise = exercises[index];
    const count = (sets[index] ?? 0) + 1;
    setSets(week, day, index, count);
    const other = exercises.find((e, i) => i !== index && (sets[i] ?? 0) < e.sets);
    const next = count < exercise.sets ? t('{name}, set {n}', { name: td(exercise.name), n: count + 1 }) : other && td(other.name);
    setTimer(next && exercise.rest > 0 ? { id: Date.now(), seconds: exercise.rest, next } : null);
  };

  return (
    <div className="page workout">
      <Link className="back" to="/workouts"><ArrowLeft aria-hidden="true" /> {t('Workouts')}</Link>
      <header>
        <h1>{td(workouts[day].title)}</h1>
        <p>{t('{day}, week {week}. Ongeveer {min} minuten.', { day: dayName(day), week, min: estimateMinutes(exercises) })}</p>
        <div className="bar" role="progressbar" aria-label={t('Voortgang van de workout')} aria-valuemin={0} aria-valuemax={totalSets} aria-valuenow={doneSets}>
          <span style={{ width: `${(doneSets / totalSets) * 100}%` }} />
        </div>
        <p className="muted">{t('{n} van {total} sets', { n: doneSets, total: totalSets })}</p>
      </header>

      {done && (
        <div className="finished" role="status">
          <h2>{t('Workout klaar')}</h2>
          <p>{t('Hij staat in je voortgang. Drink een glas water en rek nog even uit.')}</p>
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
                  <h2><button aria-haspopup="dialog" onClick={() => setGuide(e)}>{td(e.name)}</button>{ready && <Check aria-label={t('Klaar')} />}</h2>
                  <p className="ex-meta">
                    {e.sets === 1 ? t('1 keer {reps}', { reps: td(e.reps) }) : t('{n} sets van {reps}', { n: e.sets, reps: td(e.reps) })}
                    {e.rest > 0 && t(', {n} sec rust', { n: e.rest })}
                  </p>
                </div>
                <ExerciseThumb name={e.name} />
              </div>
              <p className="ex-tip">{td(e.tip)}.</p>
              {EASIER[e.name] && !ready && (
                <details className="easier">
                  <summary>{t('Te zwaar?')}</summary>
                  <p>{td(EASIER[e.name])}</p>
                </details>
              )}
              <div className="ex-sets">
                <div className="dots">
                  {Array.from({ length: e.sets }, (_, n) => (
                    <button
                      key={n}
                      className={n < count ? 'on' : ''}
                      aria-pressed={n < count}
                      aria-label={t('{name}, set {n}', { name: td(e.name), n: n + 1 })}
                      onClick={() => (n < count ? setSets(week, day, i, n) : finishSet(i))}
                    >
                      {n + 1}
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
      <button className="btn wide" onClick={() => { closeTimer(); toggleWorkout(week, day); }}>
        {done ? t('Maak deze workout weer open') : t('Markeer de hele workout als klaar')}
      </button>
      {guide && <ExerciseGuide exercise={guide} onClose={() => setGuide(null)} />}
      {timer && <RestTimer key={timer.id} seconds={timer.seconds} next={timer.next} onClose={closeTimer} />}
    </div>
  );
}
