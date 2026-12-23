import { X } from 'lucide-react';
import { HOWTO } from '../data/howto';
import { moveOf } from '../data/moves';
import { workOf } from '../data/muscles';
import { poses, type Pose } from '../data/poses';
import { EASIER } from '../data/variants';
import { pick, t, td } from '../i18n';
import { useDialog } from '../lib/back';
import { between, frameOf } from '../lib/body';
import type { Exercise } from '../lib/types';
import { Figure } from './Figure';
import { MovingFigure } from './MovingFigure';
import { MuscleMap } from './MuscleMap';
import { Muscles } from './Muscles';

/** De houding waaraan je een oefening herkent: midden in de beweging, of de tweede tekening. */
export function mainPose(name: string): Pose | undefined {
  const frames = (HOWTO[name] ?? []).map(([id]): Pose => poses[id]);
  const move = moveOf(name);
  return move && frames.length > 1 ? between(frames[0], frames[1], /Push-Ups/.test(name) ? 0.15 : 0.85) : frames[Math.min(1, frames.length - 1)];
}

/** Klein voorbeeld naast de naam. */
export function ExerciseThumb({ name }: { name: string }) {
  const pose = mainPose(name);
  return pose ? <span className="thumb"><Figure pose={pose} name={name} box={frameOf([pose])} /></span> : null;
}

/** Een venster dat sluit met het kruisje, de terugtoets, Escape of een tik ernaast. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const { ref, close } = useDialog(onClose);
  return (
    <dialog
      ref={ref} className="guide" aria-labelledby="venster"
      onCancel={(e) => { e.preventDefault(); close(); }} onClose={close}
      onClick={(e) => { if (e.target === ref.current) close(); }}
    >
      <div className="guide-body">
        <div className="guide-head">
          <h2 id="venster" tabIndex={-1} autoFocus>{title}</h2>
          <button className="icon-btn" aria-label={t('Sluiten')} onClick={close}><X aria-hidden="true" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

/** Welke spieren werken, hoe de beweging gaat en waar je op let. */
export function ExerciseGuide({ exercise, onClose }: { exercise: Exercise; onClose: () => void }) {
  const { name, tip } = exercise;
  const easier = EASIER[name];
  const { main, help } = workOf(name);
  const frames = HOWTO[name] ?? [];
  return (
    <Sheet title={td(name)} onClose={onClose}>
      {moveOf(name) && <MovingFigure key={name} name={name} />}
      {main.length > 0 && (
        <div className="guide-muscles">
          <figure className="map-card"><MuscleMap main={main} help={help} /><figcaption><span>{t('Voorkant')}</span><span>{t('Achterkant')}</span></figcaption></figure>
          <Muscles name={name} full />
        </div>
      )}
      <ol className="frames">
        {frames.map(([pose, ...text], i) => (
          <li key={i}><Figure pose={pose} name={name} box={frameOf(frames.map(([id]) => poses[id] as Pose))} /><p>{pick(...text)}</p></li>
        ))}
      </ol>
      <p className="guide-tip"><strong>{t('Let op')}</strong> {td(tip)}.</p>
      {easier && <p className="guide-tip"><strong>{t('Te zwaar?')}</strong> {td(easier)}</p>}
    </Sheet>
  );
}
