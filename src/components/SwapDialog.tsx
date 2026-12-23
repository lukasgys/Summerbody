import { workOf } from '../data/muscles';
import { t, td } from '../i18n';
import { ExerciseThumb, Sheet } from './ExerciseGuide';
import { listOf, Muscles } from './Muscles';

/** Kies een andere oefening voor dezelfde spieren. */
export function SwapDialog({ name, options, onPick, onClose }: { name: string; options: string[]; onPick: (name: string) => void; onClose: () => void }) {
  return (
    <Sheet title={t('Andere oefening')} onClose={onClose}>
      <p className="muted">{t('In plaats van {name}, alleen voor deze training. Je traint er ook mee: {muscles}.', { name: td(name), muscles: listOf(workOf(name).main).toLowerCase() })}</p>
      <ul className="swap-list">
        {options.map((option) => (
          <li key={option}>
            <button onClick={() => { onPick(option); onClose(); }}><ExerciseThumb name={option} /><span><strong>{td(option)}</strong><Muscles name={option} /></span></button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
