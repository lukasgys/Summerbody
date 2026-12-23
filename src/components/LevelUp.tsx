import { useState, type RefObject } from 'react';
import { LADDER } from '../data/ladder';
import { t, td } from '../i18n';
import type { Line, Rung } from '../lib/types';
import { LINE_NAME } from '../pages/Levels';
import { ExerciseGuide } from './ExerciseGuide';
import { useLayer } from '../lib/back';
import { LIBRARY } from '../data/variants';
import { MovingFigure } from './MovingFigure';
import { Rungs } from './Rungs';
import { Sun } from './Scene';

/** Een nieuw level: de figuur toont meteen de oefening die je erbij krijgt. */
export function LevelUp({ ups, heading, onDone }: { ups: { line: Line; rung: Rung }[]; heading: RefObject<HTMLHeadingElement>; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [guide, openGuide, closeGuide] = useLayer<boolean>('guide');
  const { line, rung } = ups[i], step = LADDER[line][rung - 1];
  return (
    <main className="training level-up" data-theme="dark">
      <section className="stage">
        <svg className="stage-sky" viewBox="0 0 390 362" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><Sun x={195} y={190} r={120} /></svg>
        <MovingFigure key={step.name} name={step.name} />
      </section>
      <section className="work" key={line}>
        <p>{t(LINE_NAME[line])}</p>
        <h1 ref={heading} tabIndex={-1}>{t('Level {n}', { n: rung })}</h1>
        <Rungs now={rung} fresh />
        <p className="level-text">{t('Je bent sterker geworden. Vanaf nu doe je {name}.', { name: td(step.name) })}</p>
        <div className="btn-row">
          <button className="btn big" onClick={() => openGuide(true)}>{t('Uitleg')}</button>
          <button className="btn primary big" onClick={() => (i + 1 < ups.length ? setI(i + 1) : onDone())}>{t('Verder')}</button>
        </div>
      </section>
      {guide && <ExerciseGuide exercise={{ ...LIBRARY[step.name], ...step }} onClose={closeGuide} />}
    </main>
  );
}
