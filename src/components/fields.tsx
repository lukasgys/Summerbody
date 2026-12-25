import type { ReactNode } from 'react';
import { t, td } from '../i18n';
import { workouts } from '../data/workouts';
import { ACTIVITIES, GOALS } from '../lib/nutrition';
import { DAYS, schedule, sortDays } from '../lib/program';
import { TIMES } from '../lib/time';
import type { DayKey, Minutes, Plan, Profile } from '../lib/types';

export function Choice<T extends string>({ legend, value, options, onChange, columns }: {
  legend: string;
  value: T;
  options: { key: T; name: string; description?: string }[];
  onChange: (value: T) => void;
  columns?: boolean;
}) {
  return (
    <fieldset className={`choice ${columns ? 'columns' : ''}`}>
      <legend>{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o.key}>
            <input type="radio" name={legend} checked={value === o.key} onChange={() => onChange(o.key)} />
            <span>
              <strong>{o.name}</strong>
              {o.description && <small>{o.description}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Vier tijden naast elkaar, en daaronder het volledige schema. */
export function TimeChoice({ legend, value, onChange }: { legend: string; value: Minutes; onChange: (value: Minutes) => void }) {
  return (
    <fieldset className="day-picker time-picker">
      <legend>{legend}</legend>
      <div>
        {TIMES.map((minutes) => (
          <label key={minutes}>
            <input type="radio" name="minuten" checked={value === minutes} onChange={() => onChange(minutes)} />
            <span>{minutes ? <>{minutes}<span className="sr-only"> {t('minuten')}</span></> : t('Volledig schema')}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Range({ label, value, unit, min, max, onChange }: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="range">
      <span>{label}</span>
      <output>{value} {unit}</output>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        aria-valuetext={`${value} ${unit}`}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

interface ProfileProps {
  value: Profile;
  onChange: (p: Profile) => void;
}

/** Wat we iedereen vragen. Zonder voeding is een doel niet meer dan een doel, dus dan staat er geen uitleg over eten bij. */
export function AboutFields({ value, onChange, food }: ProfileProps & { food?: boolean }) {
  const set = (patch: Partial<Profile>) => onChange({ ...value, ...patch });
  return (
    <>
      <Range label={t('Gewicht')} value={Math.round(value.weight)} unit="kg" min={40} max={150} onChange={(weight) => set({ weight })} />
      <Range label={t('Lengte')} value={value.height} unit="cm" min={140} max={220} onChange={(height) => set({ height })} />
      <Range label={t('Leeftijd')} value={value.age} unit={t('jaar')} min={16} max={80} onChange={(age) => set({ age })} />
      <Choice legend={t('Wat is je doel?')} value={value.goal} options={food ? GOALS : GOALS.map((g) => ({ key: g.key, name: g.name }))} onChange={(goal) => set({ goal })} />
    </>
  );
}

/** Alles wat nodig is om porties te berekenen. */
export function ProfileFields({ value, onChange }: ProfileProps) {
  const set = (patch: Partial<Profile>) => onChange({ ...value, ...patch });
  return (
    <>
      <AboutFields value={value} onChange={onChange} food />
      <Choice
        legend={t('Geslacht, voor de berekening van je verbruik')}
        columns
        value={value.gender}
        options={[{ key: 'male', name: t('Man') }, { key: 'female', name: t('Vrouw') }]}
        onChange={(gender) => set({ gender })}
      />
      <Choice legend={t('Hoe actief ben je?')} value={value.activity} options={ACTIVITIES} onChange={(activity) => set({ activity })} />
    </>
  );
}

export function PlanFields({ value, onChange, children }: { value: Plan; onChange: (p: Plan) => void; children?: ReactNode }) {
  const toggle = (day: DayKey) => {
    const on = value.trainingDays.includes(day);
    if (on && value.trainingDays.length === 1) return;
    onChange({ ...value, trainingDays: sortDays(on ? value.trainingDays.filter((d) => d !== day) : [...value.trainingDays, day]) });
  };
  const days = schedule({ ...value, moves: [] }, 1);
  return (
    <>
      <fieldset className="day-picker">
        <legend>{t('Op welke dagen train je?')}</legend>
        <div>
          {DAYS.map((d) => (
            <label key={d.key}>
              <input type="checkbox" checked={value.trainingDays.includes(d.key)} onChange={() => toggle(d.key)} />
              <span><abbr title={d.name}>{d.short}</abbr></span>
            </label>
          ))}
        </div>
      </fieldset>
      <dl className="split" aria-label={t('Je trainingen')}>
        {DAYS.filter((d) => days[d.key].planned).map((d) => <div key={d.key}><dt>{d.name}</dt><dd>{td(workouts[days[d.key].kind].title)}</dd></div>)}
      </dl>
      <TimeChoice legend={t('Hoeveel minuten wil je per training?')} value={value.minutes ?? 0} onChange={(minutes) => onChange({ ...value, minutes })} />
      <p className="muted">{value.minutes ? t('Rust inbegrepen. De app kiest de oefeningen en sets die daarin passen.') : t('Alle oefeningen en sets. Dat duurt 25 tot 50 minuten.')} {t('Je kunt dit altijd aanpassen.')}</p>
      <Range label={t('Duur')} value={value.totalWeeks} unit={t('weken')} min={4} max={24} onChange={(totalWeeks) => onChange({ ...value, totalWeeks })} />
      {children}
    </>
  );
}
