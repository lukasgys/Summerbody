import { Check, ChevronRight, Minus, Plus } from 'lucide-react';
import { locale, midSentence, t, td } from '../i18n';
import { useState } from 'react';
import { Link } from 'react-router';
import { ExerciseGuide, ExerciseThumb } from '../components/ExerciseGuide';
import { SunHero } from '../components/SunHero';
import { applyImpact } from '../data/variants';
import { workouts } from '../data/workouts';
import { SLOTS } from '../lib/nutrition';
import type { Exercise } from '../lib/types';
import { useMenu } from '../lib/useMenu';
import {
  currentWeek, dateOf, dayKeyOf, dayName, DAYS, daysLeft, doneInWeek, estimateMinutes, exercisesFor,
  isDone, isFinished, nextSession, phaseOf, streak, toDateKey, workoutId,
} from '../lib/program';
import { useStore } from '../store';

const WATER_GOAL = 8;

export function Today() {
  const { state, today, todayKey, setWater, toggleMeal, update } = useStore();
  const [guide, setGuide] = useState<Exercise | null>(null);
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
        title={finished ? t('Je programma zit erop') : t('Week {week} van {total}', { week, total: plan.totalWeeks })}
        text={finished ? t('{n} trainingen gedaan. Sterk werk.', { n: completions.length }) : left === 1 ? t('{phase}. Nog 1 dag te gaan.', { phase: phase.title }) : t('{phase}. Nog {n} dagen te gaan.', { phase: phase.title, n: left })}
      />
      <div className="page today">
        <section className="now" aria-labelledby="nu">
          <p className="date">{today.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          {finished ? (
            <>
              <h2 id="nu">{t('Klaar voor een nieuwe ronde?')}</h2>
              <p>{t('Je metingen blijven bewaard. De trainingen beginnen opnieuw bij week 1.')}</p>
              <button className="btn primary" onClick={() => update({ plan: { ...plan, startDate: todayKey }, completions: [], sets: {} })}>
                {t('Start een nieuw programma')}
              </button>
            </>
          ) : training ? (
            <>
              <h2 id="nu">{td(workouts[day].title)}</h2>
              <p>{done ? t('Klaar voor vandaag. Goed gedaan.') : t('{n} oefeningen, ongeveer {min} minuten', { n: exercises.length, min: estimateMinutes(exercises) })}</p>
              <ol className="preview">
                {exercises.map((e) => (
                  <li key={e.name}>
                    <button aria-haspopup="dialog" onClick={() => setGuide(e)}><ExerciseThumb name={e.name} /><span>{td(e.name)}</span><span>{e.sets} × {td(e.reps)}</span></button>
                  </li>
                ))}
              </ol>
              <Link className={`btn ${done ? '' : 'primary'}`} to={`/workout/${week}/${day}`}>
                {done ? t('Bekijk de workout') : started ? t('Ga verder met trainen') : t('Start de workout')}
              </Link>
            </>
          ) : (
            <>
              <h2 id="nu">{t('Rustdag')}</h2>
              <p>{next ? t('Volgende training: {day}, {title}.', { day: midSentence(dayName(next.day)), title: td(workouts[next.day].title).toLowerCase() }) : t('Alle trainingen zijn gedaan.')}</p>
              <Link className="btn" to={`/workout/${week}/sunday`}>{t('Doe een rustige herstelsessie')}</Link>
            </>
          )}
        </section>

        <section aria-labelledby="week">
          <div className="section-head">
            <h2 id="week">{t('Deze week')}</h2>
            <p>{t('{n} van {total} gedaan', { n: doneInWeek(completions, plan, week), total: plan.trainingDays.length })}{row > 1 && t(', {n} op rij', { n: row })}</p>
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
                  <span className="sr-only">{d.name}: {td(label)}</span>
                </li>
              );
            })}
          </ol>
          <Link className="more" to="/workouts">{t('Alle workouts')} <ChevronRight aria-hidden="true" /></Link>
        </section>

        <section aria-labelledby="water">
          <div className="section-head">
            <h2 id="water">{t('Water')}</h2>
            <p aria-live="polite">{t('{n} van {total} glazen', { n: water, total: WATER_GOAL })}</p>
          </div>
          <div className="water">
            <button className="icon-btn" aria-label={t('Eén glas minder')} disabled={water === 0} onClick={() => setWater(water - 1)}><Minus aria-hidden="true" /></button>
            <div className="glasses" aria-hidden="true">
              {Array.from({ length: WATER_GOAL }, (_, i) => <i key={i} className={i < water ? 'full' : ''} />)}
            </div>
            <button className="icon-btn" aria-label={t('Eén glas meer')} onClick={() => setWater(water + 1)}><Plus aria-hidden="true" /></button>
          </div>
        </section>

        <section aria-labelledby="eten">
          <div className="section-head">
            <h2 id="eten">{t('Eten vandaag')}</h2>
            <p>{state.food.showKcal ? t('{n} van {total} kcal', { n: eatenKcal, total: target.kcal }) : t('{n} van {total} maaltijden', { n: eaten.length, total: slots.length })}</p>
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
          <Link className="more" to="/nutrition">{t('Bekijk het voedingsplan')} <ChevronRight aria-hidden="true" /></Link>
        </section>
      </div>
      {guide && <ExerciseGuide exercise={guide} onClose={() => setGuide(null)} />}
    </>
  );
}
