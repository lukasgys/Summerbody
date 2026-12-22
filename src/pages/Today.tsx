import { Check, ChevronRight, Minus, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { SunHero } from '../components/SunHero';
import { applyImpact } from '../data/variants';
import { workouts } from '../data/workouts';
import { SLOTS } from '../lib/nutrition';
import { useMenu } from '../lib/useMenu';
import {
  currentWeek, dateOf, dayKeyOf, dayName, DAYS, daysLeft, doneInWeek, estimateMinutes, exercisesFor,
  isDone, isFinished, nextSession, phaseOf, streak, toDateKey, workoutId,
} from '../lib/program';
import { useStore } from '../store';

const WATER_GOAL = 8;

export function Today() {
  const { state, today, todayKey, setWater, toggleMeal, update } = useStore();
  const { plan, completions } = state;
  const week = currentWeek(plan, today);
  const day = dayKeyOf(today);
  const finished = isFinished(plan, today);
  const phase = phaseOf(plan.totalWeeks, week);
  const left = daysLeft(plan, today);
  const row = streak(plan, completions, today);

  const training = !finished && plan.trainingDays.includes(day);
  const done = isDone(completions, week, day);
  const exercises = applyImpact(exercisesFor(day, week, plan.totalWeeks), state.lowImpact);
  const started = (state.sets[workoutId(week, day)] ?? []).some((n) => n > 0);
  const next = nextSession(plan, completions, today);

  const { target, plates } = useMenu(day);
  const eaten = (state.meals[todayKey] ?? []).filter((slot) => plates[slot]);
  const eatenKcal = eaten.reduce((sum, slot) => sum + plates[slot]!.kcal, 0);
  const slots = SLOTS.filter((s) => plates[s.key]);
  const water = state.water[todayKey] ?? 0;

  return (
    <>
      <SunHero
        week={finished ? plan.totalWeeks : week}
        totalWeeks={plan.totalWeeks}
        title={finished ? 'Je programma zit erop' : `Week ${week} van ${plan.totalWeeks}`}
        text={finished ? `${completions.length} trainingen gedaan. Sterk werk.` : `${phase.title}. Nog ${left} ${left === 1 ? 'dag' : 'dagen'} te gaan.`}
      />
      <div className="page today">
        <section className="now" aria-labelledby="nu">
          <p className="date">{today.toLocaleDateString('nl-BE', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          {finished ? (
            <>
              <h2 id="nu">Klaar voor een nieuwe ronde?</h2>
              <p>Je metingen blijven bewaard. De trainingen beginnen opnieuw bij week 1.</p>
              <button className="btn primary" onClick={() => update({ plan: { ...plan, startDate: todayKey }, completions: [], sets: {} })}>
                Start een nieuw programma
              </button>
            </>
          ) : training ? (
            <>
              <h2 id="nu">{workouts[day].title}</h2>
              <p>{done ? 'Klaar voor vandaag. Goed gedaan.' : `${exercises.length} oefeningen, ongeveer ${estimateMinutes(exercises)} minuten`}</p>
              <ol className="preview">
                {exercises.map((e) => <li key={e.name}><span>{e.name}</span><span>{e.sets} × {e.reps}</span></li>)}
              </ol>
              <Link className={`btn ${done ? '' : 'primary'}`} to={`/workout/${week}/${day}`}>
                {done ? 'Bekijk de workout' : started ? 'Ga verder met trainen' : 'Start de workout'}
              </Link>
            </>
          ) : (
            <>
              <h2 id="nu">Rustdag</h2>
              <p>{next ? `Volgende training: ${dayName(next.day).toLowerCase()}, ${workouts[next.day].title.toLowerCase()}.` : 'Alle trainingen zijn gedaan.'}</p>
              <Link className="btn" to={`/workout/${week}/sunday`}>Doe een rustige herstelsessie</Link>
            </>
          )}
        </section>

        <section aria-labelledby="week">
          <div className="section-head">
            <h2 id="week">Deze week</h2>
            <p>{doneInWeek(completions, plan, week)} van {plan.trainingDays.length} gedaan{row > 1 && `, ${row} op rij`}</p>
          </div>
          <ol className="week-strip">
            {DAYS.map((d) => {
              const planned = plan.trainingDays.includes(d.key);
              const isToday = d.key === day && !finished;
              const ok = isDone(completions, week, d.key);
              const missed = planned && !ok && toDateKey(dateOf(plan, week, d.key)) < todayKey && toDateKey(dateOf(plan, week, d.key)) >= plan.startDate;
              const label = ok ? 'gedaan' : missed ? 'gemist' : planned ? 'gepland' : 'rust';
              return (
                <li key={d.key} className={`${label} ${isToday ? 'is-today' : ''}`} aria-current={isToday ? 'date' : undefined}>
                  <span aria-hidden="true">{d.short}</span>
                  <span className="mark" aria-hidden="true">{ok && <Check />}</span>
                  <span className="sr-only">{d.name}: {label}</span>
                </li>
              );
            })}
          </ol>
          <Link className="more" to="/workouts">Alle workouts <ChevronRight aria-hidden="true" /></Link>
        </section>

        <section aria-labelledby="water">
          <div className="section-head">
            <h2 id="water">Water</h2>
            <p aria-live="polite">{water} van {WATER_GOAL} glazen</p>
          </div>
          <div className="water">
            <button className="icon-btn" aria-label="Eén glas minder" disabled={water === 0} onClick={() => setWater(water - 1)}><Minus aria-hidden="true" /></button>
            <div className="glasses" aria-hidden="true">
              {Array.from({ length: WATER_GOAL }, (_, i) => <i key={i} className={i < water ? 'full' : ''} />)}
            </div>
            <button className="icon-btn" aria-label="Eén glas meer" onClick={() => setWater(water + 1)}><Plus aria-hidden="true" /></button>
          </div>
        </section>

        <section aria-labelledby="eten">
          <div className="section-head">
            <h2 id="eten">Eten vandaag</h2>
            <p>{state.food.showKcal ? `${eatenKcal} van ${target.kcal} kcal` : `${eaten.length} van ${slots.length} maaltijden`}</p>
          </div>
          <ul className="meal-checks">
            {slots.map((s) => (
              <li key={s.key}>
                <label>
                  <input type="checkbox" checked={eaten.includes(s.key)} onChange={() => toggleMeal(s.key)} />
                  <span><small>{s.name}</small>{plates[s.key]!.name}</span>
                </label>
              </li>
            ))}
          </ul>
          <Link className="more" to="/nutrition">Bekijk het voedingsplan <ChevronRight aria-hidden="true" /></Link>
        </section>
      </div>
    </>
  );
}
