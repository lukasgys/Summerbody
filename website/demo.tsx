import { useState } from 'react';
import { MovingFigure } from '../src/components/MovingFigure';
import { workouts } from '../src/data/workouts';
import { pick, td } from '../src/i18n';
import { estimateMinutes, fit } from '../src/lib/time';
import type { DayKey, Minutes } from '../src/lib/types';

const TIMES: Minutes[] = [10, 15, 20, 30];
const KINDS: DayKey[] = ['monday', 'tuesday', 'thursday'];
const zeg = (nl: string, en: string) => pick(nl, en, en);

/** Kies je tijd en je krijgt de echte training, met dezelfde rekenregels als in de app. */
export function Demo() {
  const [minutes, setMinutes] = useState<Minutes>(15);
  const [kind, setKind] = useState<DayKey>('monday');
  const [chosen, setChosen] = useState<string>();
  const list = fit(workouts[kind].exercises, kind, minutes);
  const now = list.find((e) => e.name === chosen) ?? list[0];
  return (
    <div className="demo">
      <div>
        <fieldset><legend>{zeg('Hoeveel tijd heb je?', 'How much time do you have?')}</legend>
          <div className="tijden">{TIMES.map((m) => <label key={m}><input type="radio" name="tijd" checked={m === minutes} onChange={() => setMinutes(m)} /><span>{`${m} min`}</span></label>)}</div>
        </fieldset>
        <fieldset><legend>{zeg('Wat wil je trainen?', 'What do you want to train?')}</legend>
          <div className="tijden">{KINDS.map((k) => <label key={k}><input type="radio" name="soort" checked={k === kind} onChange={() => setKind(k)} /><span>{td(workouts[k].title)}</span></label>)}</div>
        </fieldset>
        <p aria-live="polite">{zeg(`${list.length} oefeningen, ongeveer ${estimateMinutes(list)} minuten met rust erbij.`, `${list.length} exercises, about ${estimateMinutes(list)} minutes including rest.`)}</p>
        <ul>{list.map((e) => <li key={e.name}><button type="button" aria-pressed={e === now} onClick={() => setChosen(e.name)}><strong>{td(e.name)}</strong><span>{`${e.sets} × ${td(e.reps)}`}</span></button></li>)}</ul>
      </div>
      <figure><MovingFigure key={now.name} name={now.name} />
        <figcaption><strong>{td(now.name)}</strong><br />{`${td(now.tip)}.`}<span className="kleur"><i className="oranje" /> {zeg('werkt het hardst', 'works hardest')} <i className="geel" /> {zeg('helpt mee', 'helps')}</span></figcaption>
      </figure>
    </div>
  );
}
