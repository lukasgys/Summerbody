import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { HOWTO } from '../data/howto';
import { EASIER } from '../data/variants';
import { pick, t, td } from '../i18n';
import type { Exercise } from '../lib/types';
import { Figure } from './Figure';
import { MovingFigure } from './MovingFigure';
import { moveOf } from '../data/moves';

/** Klein voorbeeld naast de naam: de houding waar de oefening om draait. */
export function ExerciseThumb({ name }: { name: string }) {
  const frames = HOWTO[name];
  return frames ? <span className="thumb"><Figure pose={frames[Math.min(1, frames.length - 1)][0]} /></span> : null;
}

/** Venster met de tekeningen en uitleg van één oefening. */
export function ExerciseGuide({ exercise, onClose }: { exercise: Exercise; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    document.documentElement.classList.add('locked');
    return () => {
      document.documentElement.classList.remove('locked');
      element.close();
    };
  }, []);
  const easier = EASIER[exercise.name];

  return (
    <dialog
      ref={dialog} className="guide" aria-labelledby="uitleg"
      onClose={onClose}
      onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}
    >
      <div className="guide-body">
        <div className="guide-head">
          <h2 id="uitleg" tabIndex={-1} autoFocus>{td(exercise.name)}</h2>
          <button className="icon-btn" aria-label={t('Sluiten')} onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button>
        </div>
        {moveOf(exercise.name) && <MovingFigure key={exercise.name} name={exercise.name} />}
        <ol className="frames">
          {(HOWTO[exercise.name] ?? []).map(([pose, ...text], i) => (
            <li key={i}><Figure pose={pose} /><p>{pick(...text)}</p></li>
          ))}
        </ol>
        <p className="guide-tip"><strong>{t('Let op')}</strong> {td(exercise.tip)}.</p>
        {easier && <p className="guide-tip"><strong>{t('Te zwaar?')}</strong> {td(easier)}</p>}
      </div>
    </dialog>
  );
}
