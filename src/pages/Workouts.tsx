import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { midSentence, t, td } from '../i18n';
import { useState } from 'react';
import { Link } from 'react-router';
import { workouts } from '../data/workouts';
import { currentWeek, dayKeyOf, DAYS, doneInWeek, estimateMinutes, exercisesFor, isDone, phaseOf } from '../lib/program';
import { useStore } from '../store';

export function Workouts() {
  const { state, today } = useStore();
  const { plan, completions } = state;
  const now = currentWeek(plan, today);
  const [week, setWeek] = useState(now);
  const phase = phaseOf(plan.totalWeeks, week);

  return (
    <div className="page">
      <h1>{t('Workouts')}</h1>
      <div className="stepper">
        <button className="icon-btn" aria-label={t('Vorige week')} disabled={week === 1} onClick={() => setWeek(week - 1)}><ChevronLeft aria-hidden="true" /></button>
        <div aria-live="polite">
          <strong>{week === now ? t('Week {week}, deze week', { week }) : t('Week {week}', { week })}</strong>
          <span>{t('{n} van {total} gedaan', { n: doneInWeek(completions, plan, week), total: plan.trainingDays.length })}</span>
        </div>
        <button className="icon-btn" aria-label={t('Volgende week')} disabled={week === plan.totalWeeks} onClick={() => setWeek(week + 1)}><ChevronRight aria-hidden="true" /></button>
      </div>
      <p className="phase-note"><strong>{t('Fase {phase}, week {from} tot {to}.', { phase: midSentence(phase.title), from: phase.from, to: phase.to })}</strong> {phase.hint}</p>
      <ul className="workout-list">
        {DAYS.map((d) => {
          const planned = plan.trainingDays.includes(d.key);
          const done = isDone(completions, week, d.key);
          const exercises = exercisesFor(d.key, week, plan.totalWeeks);
          const isToday = week === now && dayKeyOf(today) === d.key;
          return (
            <li key={d.key} className={planned ? '' : 'extra'}>
              <Link to={`/workout/${week}/${d.key}`}>
                <span className="day">{isToday ? t('Vandaag') : d.name}</span>
                <strong>{td(workouts[d.key].title)}</strong>
                <span className="meta">{t('{n} oefeningen, {min} min', { n: exercises.length, min: estimateMinutes(exercises) })}{!planned && t(', extra')}</span>
                {done ? <span className="done-mark"><Check aria-hidden="true" /><span className="sr-only">{t('Gedaan')}</span></span> : <ChevronRight aria-hidden="true" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
