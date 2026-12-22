import { ArrowLeft, Check } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router';
import { RestTimer, unlockAudio } from '../components/RestTimer';
import { applyImpact, EASIER } from '../data/variants';
import { workouts } from '../data/workouts';
import { currentWeek, dayName, estimateMinutes, exercisesFor, isDone, workoutId } from '../lib/program';
import type { DayKey } from '../lib/types';
import { useStore } from '../store';
import { NotFound } from './Info';

export function WorkoutPage() {
  const params = useParams<{ week?: string; day: string }>();
  const { state, today, setSets, toggleWorkout } = useStore();
  const [timer, setTimer] = useState<{ id: number; seconds: number; next: string } | null>(null);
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
    const upcoming = count < exercise.sets
      ? `${exercise.name}, set ${count + 1}`
      : exercises.find((e, i) => i !== index && (sets[i] ?? 0) < e.sets)?.name;
    setTimer(upcoming && exercise.rest > 0 ? { id: Date.now(), seconds: exercise.rest, next: upcoming } : null);
  };

  return (
    <div className="page workout">
      <Link className="back" to="/workouts"><ArrowLeft aria-hidden="true" /> Workouts</Link>
      <header>
        <h1>{workouts[day].title}</h1>
        <p>{dayName(day)}, week {week}. Ongeveer {estimateMinutes(exercises)} minuten.</p>
        <div className="bar" role="progressbar" aria-label="Voortgang van de workout" aria-valuemin={0} aria-valuemax={totalSets} aria-valuenow={doneSets}>
          <span style={{ width: `${(doneSets / totalSets) * 100}%` }} />
        </div>
        <p className="muted">{doneSets} van {totalSets} sets</p>
      </header>

      {done && (
        <div className="finished" role="status">
          <h2>Workout klaar</h2>
          <p>Hij staat in je voortgang. Drink een glas water en rek nog even uit.</p>
          <Link className="btn" to="/progress">Bekijk je voortgang</Link>
        </div>
      )}

      <ol className="exercises">
        {exercises.map((e, i) => {
          const count = Math.min(e.sets, sets[i] ?? 0);
          const ready = count === e.sets;
          return (
            <li key={e.name} className={`${ready ? 'ready' : ''} ${i === active ? 'active' : ''}`}>
              <div className="ex-head">
                <h2>{e.name}</h2>
                {ready && <Check aria-label="Klaar" />}
              </div>
              <p className="ex-meta">{e.sets} {e.sets === 1 ? 'keer' : 'sets van'} {e.reps}{e.rest > 0 && `, ${e.rest} sec rust`}</p>
              <p className="ex-tip">{e.tip}.</p>
              {EASIER[e.name] && !ready && (
                <details className="easier">
                  <summary>Te zwaar?</summary>
                  <p>{EASIER[e.name]}</p>
                </details>
              )}
              <div className="ex-sets">
                <div className="dots">
                  {Array.from({ length: e.sets }, (_, n) => (
                    <button
                      key={n}
                      className={n < count ? 'on' : ''}
                      aria-pressed={n < count}
                      aria-label={`${e.name}, set ${n + 1}`}
                      onClick={() => (n < count ? setSets(week, day, i, n) : finishSet(i))}
                    >
                      {n + 1}
                    </button>
                  ))}
                </div>
                {!ready && (
                  <button className={`btn small ${i === active ? 'primary' : ''}`} onClick={() => finishSet(i)}>
                    Set {count + 1} klaar
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <button className="btn wide" onClick={() => { closeTimer(); toggleWorkout(week, day); }}>
        {done ? 'Maak deze workout weer open' : 'Markeer de hele workout als klaar'}
      </button>
      {timer && <RestTimer key={timer.id} seconds={timer.seconds} next={timer.next} onClose={closeTimer} />}
    </div>
  );
}
