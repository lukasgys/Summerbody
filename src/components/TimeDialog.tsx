import { useState } from 'react';
import { t } from '../i18n';
import { trainingOf } from '../lib/level';
import { estimateMinutes } from '../lib/time';
import type { DayKey, Kind } from '../lib/types';
import { useStore } from '../store';
import { Sheet } from './ExerciseGuide';
import { TimeChoice } from './fields';

/** Kies hoeveel tijd je hebt, en zie meteen wat je dan doet. */
export function TimeDialog({ week, day, kind, onClose }: { week: number; day: DayKey; kind?: Kind; onClose: () => void }) {
  const { state, setTime } = useStore();
  const { id, minutes } = trainingOf(state, week, day, kind);
  const [chosen, setChosen] = useState(minutes);
  const { exercises } = trainingOf({ ...state, short: [], time: { ...state.time, [id]: chosen } }, week, day, kind);
  const pick = (always: boolean) => { setTime(week, day, chosen, always, kind); onClose(); };
  return (
    <Sheet title={t('Hoeveel tijd heb je?')} onClose={onClose}>
      <TimeChoice legend={t('Minuten per training')} value={chosen} onChange={setChosen} />
      <p className="time-result" role="status">
        <strong>{t('{n} oefeningen, {sets} sets', { n: exercises.length, sets: exercises.reduce((n, e) => n + e.sets, 0) })}</strong>
        <span>{t('Ongeveer {min} minuten, rust inbegrepen.', { min: estimateMinutes(exercises) })}</span>
      </p>
      <div className="btn-stack">
        <button className="btn primary" onClick={() => pick(false)}>{t('Alleen voor deze training')}</button>
        <button className="btn" onClick={() => pick(true)}>{t('Voortaan voor elke training')}</button>
      </div>
    </Sheet>
  );
}
