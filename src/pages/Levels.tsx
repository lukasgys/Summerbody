import { ArrowLeft, Check, Lock } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ExerciseGuide, ExerciseThumb } from '../components/ExerciseGuide';
import { PageHead } from '../components/Scene';
import { LADDER, LINES, lineOf } from '../data/ladder';
import { LIBRARY } from '../data/variants';
import { workouts } from '../data/workouts';
import { t, td, type Key } from '../i18n';
import { useLayer, useLeave } from '../lib/back';
import { bestSecond } from '../lib/climb';
import { isTimed } from '../lib/log';
import { currentWeek, DAYS, schedule } from '../lib/program';
import type { Line, Rung } from '../lib/types';
import { useStore } from '../store';

export const LINE_NAME: Record<Line, Key> = { push: 'Duwen', pull: 'Trekken', legs: 'Benen', core: 'Core' };

/** Per beweging vijf oefeningen, van licht naar zwaar. */
export function Levels() {
  const goBack = useLeave();
  const [guide, openGuide, closeGuide] = useLayer<string>('guide');
  return (
    <>
      <PageHead title={t('Levels')} />
      <div className="page narrow levels">
        <Link className="back" to="/progress" onClick={(e) => { e.preventDefault(); goBack('/progress'); }}><ArrowLeft aria-hidden="true" /> {t('Terug')}</Link>
        <p className="lead">{t('Elk level is een zwaardere oefening. Haal het doel en je krijgt de volgende.')}</p>
        {LINES.map((line) => <Ladder key={line} line={line} onGuide={openGuide} />)}
      </div>
      {guide && <ExerciseGuide exercise={LIBRARY[guide]} onClose={closeGuide} />}
    </>
  );
}

function Ladder({ line, onGuide }: { line: Line; onGuide: (name: string) => void }) {
  const { state, today, setRung } = useStore();
  const now = state.ladder.now[line], top = state.ladder.top[line];
  const [shown, setShown] = useState<number>(now);
  const step = LADDER[line][shown - 1], open = shown <= top;
  const timed = isTimed(step.reps), best = bestSecond(state, step.name);
  // Wie weinig dagen traint, heeft niet elke beweging in het schema.
  const has = (kind: keyof typeof workouts) => workouts[kind].exercises.some((e) => lineOf(e.name) === line);
  const days = schedule(state.plan, currentWeek(state.plan, today));
  const planned = DAYS.some((d) => days[d.key].planned && has(days[d.key].kind));
  const other = DAYS.find((d) => has(d.key))!.key;

  return (
    <section aria-labelledby={`level-${line}`}>
      <div className="section-head"><h2 id={`level-${line}`}>{t(LINE_NAME[line])}</h2><p><strong>{t('Level {n}', { n: now })}</strong></p></div>
      <div className="ladder" role="group" aria-labelledby={`level-${line}`}>
        {LADDER[line].map((s, i) => {
          const n = i + 1;
          return (
            <button
              key={s.name} className={n === now ? 'now' : n <= top ? 'got' : 'locked'} aria-pressed={n === shown} onClick={() => setShown(n)}
              aria-label={`${t('Level {n}', { n })}: ${td(s.name)}, ${n === now ? t('hier train je nu') : n <= top ? t('gehaald') : t('nog niet gehaald')}`}
            >
              <ExerciseThumb name={s.name} />
              <span className="ladder-n">{n === now ? n : n <= top ? <Check aria-hidden="true" /> : <Lock aria-hidden="true" />}</span>
            </button>
          );
        })}
      </div>
      <div className="ladder-info" aria-live="polite">
        <h3>{td(step.name)}</h3>
        <p>
          {!open ? t('Komt vrij op level {n}.', { n: shown })
            : !step.goal ? t('Het hoogste level. Blijf hier sterker worden.')
              : timed ? t('Hou {n} seconden vol in twee sets van dezelfde training, dan ga je naar level {next}.', { n: step.goal, next: shown + 1 })
                : t('Haal {n} in twee sets van dezelfde training, dan ga je naar level {next}.', { n: step.goal, next: shown + 1 })}
          {open && step.goal && best > 0 && <> {timed ? t('In twee sets hield je al {n} seconden vol.', { n: best }) : t('In twee sets haalde je al {n}.', { n: best })}</>}
        </p>
        {!planned && shown === now && <p className="muted">{t('Zit nu niet in je schema. Doe hiervoor de extra training {title}.', { title: td(workouts[other].title) })}</p>}
        <div className="ladder-actions">
          <button className="btn small" onClick={() => onGuide(step.name)}>{t('Uitleg')}<span className="sr-only">: {td(step.name)}</span></button>
          {open && shown !== now && <button className="btn small" onClick={() => setRung(line, shown as Rung)}>{t('Train op level {n}', { n: shown })}</button>}
        </div>
      </div>
    </section>
  );
}
