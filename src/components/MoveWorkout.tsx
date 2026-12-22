import { midSentence, t } from '../i18n';
import { dayName, moveTargets } from '../lib/program';
import type { DayKey } from '../lib/types';
import { useStore } from '../store';

/** Zet een training op een vrije dag in dezelfde week. */
export function MoveWorkout({ week, day, onMoved }: { week: number; day: DayKey; onMoved: (to: DayKey) => void }) {
  const { state, today, moveWorkout } = useStore();
  const targets = moveTargets(state.plan, state.completions, week, day, today);
  if (!targets.length) return null;
  return (
    <details className="easier move">
      <summary>{t('Geen tijd? Kies een andere dag')}</summary>
      <p className="muted">{t('Alleen voor deze week. Je reeks blijft staan.')}</p>
      <div>
        {targets.map((to) => (
          <button key={to} className="btn small" aria-label={t('Verplaats naar {day}', { day: midSentence(dayName(to)) })} onClick={() => { moveWorkout(week, day, to); onMoved(to); }}>{dayName(to)}</button>
        ))}
      </div>
    </details>
  );
}
