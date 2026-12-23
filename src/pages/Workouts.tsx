import { ExerciseThumb } from '../components/ExerciseGuide';
import { PageHead } from '../components/Scene';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { midSentence, t, td } from '../i18n';
import { Link } from 'react-router';
import { workouts } from '../data/workouts';
import { currentWeek, dayKeyOf, DAYS, doneInWeek, estimateMinutes, isDone, phaseOf, schedule } from '../lib/program';
import { usePlace } from '../lib/back';
import { trainingOf } from '../lib/level';
import { useStore } from '../store';

export function Workouts() {
  const { state, today } = useStore();
  const { plan, completions } = state;
  const now = currentWeek(plan, today);
  const [chosen, setWeek] = usePlace('week', now);
  const week = Math.min(chosen, plan.totalWeeks);
  const phase = phaseOf(plan.totalWeeks, week);
  const days = schedule(plan, week);

  return (
    <>
    <PageHead title={t('Workouts')} />
    <div className="page">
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
          const planned = days[d.key].planned;
          const done = isDone(completions, week, d.key);
          const { kind, exercises } = trainingOf(state, week, d.key);
          const isToday = week === now && dayKeyOf(today) === d.key;
          return (
            <li key={d.key} className={planned ? '' : 'extra'}>
              <Link to={`/workout/${week}/${d.key}`}>
                <ExerciseThumb name={exercises[0].name} />
                <span className="day">{isToday ? t('Vandaag') : d.name}</span>
                <strong>{td(workouts[kind].title)}</strong>
                <span className="meta">{t('{n} oefeningen, {min} min', { n: exercises.length, min: estimateMinutes(exercises) })}{!planned && t(', extra')}</span>
                {done ? <span className="done-mark"><Check aria-hidden="true" /><span className="sr-only">{t('Gedaan')}</span></span> : <ChevronRight aria-hidden="true" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
    </>
  );
}
