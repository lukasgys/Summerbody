import { Check, ChevronDown, ChevronRight, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ExerciseGuide, ExerciseThumb, mainPose } from '../components/ExerciseGuide';
import { Figure } from '../components/Figure';
import { MoveWorkout } from '../components/MoveWorkout';
import { unlockAudio } from '../components/RestTimer';
import { SunHero } from '../components/Scene';
import { poses } from '../data/poses';
import { workouts } from '../data/workouts';
import { locale, midSentence, t, td } from '../i18n';
import { useLayer, usePlace } from '../lib/back';
import { frameOf } from '../lib/body';
import { levelOf, trainingOf } from '../lib/level';
import { archive } from '../lib/log';
import { SLOTS, WATER_GOAL } from '../lib/nutrition';
import {
  currentWeek, dateOf, dayKeyOf, dayName, DAYS, doneInWeek, estimateMinutes,
  isDone, isFinished, nextSession, schedule, streak, toDateKey,
} from '../lib/program';
import type { DayKey, Kind, MealSlot } from '../lib/types';
import { useMenu } from '../lib/useMenu';
import { useStore } from '../store';

/** Tot welk uur een maaltijd nog moet komen. */
const UNTIL: Record<MealSlot, number> = { breakfast: 10, snack1: 12, lunch: 15, snack2: 17, dinner: 24 };

export function Today() {
  const { state, today, todayKey, setWater, toggleMeal, update, moveWorkout } = useStore();
  const [moved, setMoved] = useState<DayKey | null>(null);
  const [guide, openGuide, closeGuide] = useLayer<string>('guide');
  const [open, setOpen] = usePlace('list', false);
  const { plan, completions } = state;
  const week = currentWeek(plan, today);
  const day = dayKeyOf(today);
  const finished = isFinished(plan, today);
  const row = streak(plan, completions, today);

  const days = schedule(plan, week);
  const planned = !finished && days[day].planned;
  const done = isDone(completions, week, day);
  const { id, kind, exercises } = trainingOf(state, week, day);
  const shown = exercises.find((e) => e.name === guide);
  const isMissed = (key: DayKey) => {
    const date = toDateKey(dateOf(plan, week, key));
    return days[key].planned && !isDone(completions, week, key) && date < todayKey && date >= plan.startDate;
  };
  const missed = DAYS.map((d) => d.key).find(isMissed);
  const started = (state.sets[id] ?? []).some((n) => n > 0);
  const next = nextSession(plan, completions, today);

  const { plates } = useMenu(day);
  const eaten = state.meals[todayKey] ?? [];
  const hour = new Date().getHours();
  const meal = SLOTS.find((s) => plates[s.key] && !eaten.includes(s.key) && UNTIL[s.key] > hour);
  const water = Math.min(WATER_GOAL, state.water[todayKey] ?? 0);
  const enough = water === WATER_GOAL;

  const active = planned && !done;
  const pose = active ? (mainPose(exercises[0].name) ?? poses.stand) : finished || done ? poses.cheer : poses.dog;

  return (
    <>
      <SunHero
        week={finished ? plan.totalWeeks : week}
        totalWeeks={plan.totalWeeks}
        top={(
          <>
            <p className="hero-week">{finished ? t('{n} van {total} weken', { n: plan.totalWeeks, total: plan.totalWeeks }) : t('Week {week} van {total}', { week, total: plan.totalWeeks })}</p>
            <p className="date">{today.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          </>
        )}
        figure={<Figure pose={pose} name={active ? exercises[0].name : ''} box={frameOf([pose])} floor={false} />}
      >
        {finished ? (
          <>
            <h1>{t('Je programma zit erop')}</h1>
            <p>{t('{n} trainingen gedaan. Sterk werk.', { n: completions.length })} {t('Je metingen en records blijven bewaard. De trainingen beginnen opnieuw bij week 1.')}</p>
            <button
              className="btn primary big"
              onClick={() => update({
                plan: { ...plan, startDate: todayKey, moves: [] },
                levels: Object.fromEntries(DAYS.map((d): [Kind, number] => [d.key, levelOf(state, d.key)])),
                completions: [], sets: {}, swaps: {}, log: archive(state.log, plan.startDate),
              })}
            >
              {t('Start een nieuw programma')}
            </button>
          </>
        ) : planned ? (
          <>
            <h1><button className="hero-title" aria-expanded={open} aria-controls="oefeningen" onClick={() => setOpen(!open)}>{td(workouts[kind].title)} <ChevronDown aria-hidden="true" /></button></h1>
            <p>{done ? t('Klaar voor vandaag. Goed gedaan.') : t('{n} oefeningen, ongeveer {min} minuten', { n: exercises.length, min: estimateMinutes(exercises) })}</p>
            {open && (
              <div id="oefeningen">
                <ol className="preview">
                  {exercises.map((e) => (
                    <li key={e.name}>
                      <button aria-haspopup="dialog" onClick={() => openGuide(e.name)}><ExerciseThumb name={e.name} /><span>{td(e.name)}</span><span>{e.sets} × {td(e.reps)}</span></button>
                    </li>
                  ))}
                </ol>
                {!done && <Link className="more" to={`/workout/${week}/${day}`}>{t('Alles op één blad')} <ChevronRight aria-hidden="true" /></Link>}
              </div>
            )}
            {done
              ? <Link className="btn big" to={`/workout/${week}/${day}`}>{t('Bekijk de workout')}</Link>
              : <Link className="btn primary big" to={`/training/${week}/${day}`} onClick={unlockAudio}>{started ? t('Ga verder met trainen') : t('Start de workout')}</Link>}
          </>
        ) : (
          <>
            <h1>{t('Rustdag')}</h1>
            {moved && <p role="status">{t('Je training staat nu op {day}.', { day: midSentence(dayName(moved)) })}</p>}
            <p>{next ? t('Volgende training: {day}, {title}.', { day: midSentence(dayName(next.day)), title: td(workouts[next.kind].title).toLowerCase() }) : t('Alle trainingen zijn gedaan.')}</p>
            {done ? <Link className="btn big" to={`/workout/${week}/${day}`}>{t('Bekijk de workout')}</Link> : (
              <>
                {missed && <button className="btn primary big" onClick={() => moveWorkout(week, missed, day)}>{t('Haal {day} vandaag in', { day: midSentence(dayName(missed)) })}</button>}
                <Link className="btn big" to={`/workout/${week}/${day}/sunday`}>{t('Doe een rustige herstelsessie')}</Link>
              </>
            )}
          </>
        )}
      </SunHero>

      <div className="page today">
        <section aria-labelledby="week">
          <div className="section-head">
            <h2 id="week">{t('Deze week')}</h2>
            <p>{t('{n} van {total} gedaan', { n: doneInWeek(completions, plan, week), total: plan.trainingDays.length })}{row > 1 && t(', {n} op rij', { n: row })}</p>
          </div>
          <ol className="week-strip">
            {DAYS.map((d) => {
              const isToday = d.key === day && !finished;
              const ok = isDone(completions, week, d.key);
              const label = ok ? 'gedaan' : isMissed(d.key) ? 'gemist' : days[d.key].planned ? 'gepland' : 'rust';
              return (
                <li key={d.key} className={`${label} ${isToday ? 'is-today' : ''}`} aria-current={isToday ? 'date' : undefined}>
                  <span aria-hidden="true">{d.short}</span>
                  <span className="mark" aria-hidden="true">{ok && <Check />}</span>
                  <span className="sr-only">{d.name}: {td(label)}</span>
                </li>
              );
            })}
          </ol>
          {active && <MoveWorkout week={week} day={day} onMoved={setMoved} />}
        </section>

        <section aria-labelledby="water">
          <div className="section-head">
            <h2 id="water">{t('Water')}</h2>
            {!enough && <p aria-live="polite">{t('{n} van {total} glazen', { n: water, total: WATER_GOAL })}</p>}
          </div>
          <div className="water">
            <button className="icon-btn" aria-label={t('Eén glas minder')} disabled={water === 0} onClick={() => setWater(water - 1)}><Minus aria-hidden="true" /></button>
            <div className="glasses" aria-hidden="true">
              {Array.from({ length: WATER_GOAL }, (_, i) => <i key={i} className={i < water ? 'full' : ''} />)}
            </div>
            <button className="icon-btn" aria-label={t('Eén glas meer')} disabled={enough} onClick={() => setWater(water + 1)}><Plus aria-hidden="true" /></button>
          </div>
          <div role="status">
            {enough && <p className="water-done"><Check aria-hidden="true" /><span><strong>{t('Goed zo!')}</strong> {t('Je hebt vandaag genoeg gedronken. Heb je nog dorst, drink dan gerust verder.')}</span></p>}
          </div>
        </section>

        <section className="next-meal" aria-labelledby="eten">
          <div>
            <h2 id="eten">{meal ? t('Straks: {meal}', { meal: midSentence(meal.name) }) : t('Eten vandaag')}</h2>
            <p aria-live="polite">{meal ? plates[meal.key]!.name : t('Er staat niets meer op je menu.')}</p>
            <Link className="more" to="/nutrition">{t('Bekijk het menu')} <ChevronRight aria-hidden="true" /></Link>
          </div>
          {meal && <button className="icon-btn" aria-label={t('{name} is gegeten', { name: plates[meal.key]!.name })} onClick={() => toggleMeal(meal.key)}><Check aria-hidden="true" /></button>}
        </section>
      </div>
      {shown && <ExerciseGuide exercise={shown} onClose={closeGuide} />}
    </>
  );
}
