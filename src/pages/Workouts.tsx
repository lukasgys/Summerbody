import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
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
      <h1>Workouts</h1>
      <div className="stepper">
        <button className="icon-btn" aria-label="Vorige week" disabled={week === 1} onClick={() => setWeek(week - 1)}><ChevronLeft aria-hidden="true" /></button>
        <div aria-live="polite">
          <strong>Week {week}{week === now && ', deze week'}</strong>
          <span>{doneInWeek(completions, plan, week)} van {plan.trainingDays.length} gedaan</span>
        </div>
        <button className="icon-btn" aria-label="Volgende week" disabled={week === plan.totalWeeks} onClick={() => setWeek(week + 1)}><ChevronRight aria-hidden="true" /></button>
      </div>
      <p className="phase-note"><strong>Fase {phase.title.toLowerCase()}, week {phase.from} tot {phase.to}.</strong> {phase.hint}</p>
      <ul className="workout-list">
        {DAYS.map((d) => {
          const planned = plan.trainingDays.includes(d.key);
          const done = isDone(completions, week, d.key);
          const exercises = exercisesFor(d.key, week, plan.totalWeeks);
          const isToday = week === now && dayKeyOf(today) === d.key;
          return (
            <li key={d.key} className={planned ? '' : 'extra'}>
              <Link to={`/workout/${week}/${d.key}`}>
                <span className="day">{isToday ? 'Vandaag' : d.name}</span>
                <strong>{workouts[d.key].title}</strong>
                <span className="meta">{exercises.length} oefeningen, {estimateMinutes(exercises)} min{!planned && ', extra'}</span>
                {done ? <span className="done-mark"><Check aria-hidden="true" /><span className="sr-only">Gedaan</span></span> : <ChevronRight aria-hidden="true" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
