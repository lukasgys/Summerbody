import { Search, X } from 'lucide-react';
import { localize, t } from '../i18n';
import { useId, useState } from 'react';
import { ALLERGENS, foods, type FoodId } from '../data/foods';
import { DIETS } from '../lib/meals';
import { foodName, foodShort } from '../lib/foodText';
import type { Avoid, FoodPrefs } from '../lib/types';
import { Choice } from './fields';

const INTOLERANCES: { key: Avoid; name: string }[] = [...localize([{ key: 'lactose' as const, name: 'Lactose' }], 'name'), ...ALLERGENS];

export function Chips<T extends string>({ legend, hint, options, value, onChange }: {
  legend: string;
  hint?: string;
  options: { key: T; name: string }[];
  value: T[];
  onChange: (value: T[]) => void;
}) {
  const toggle = (key: T) => onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key]);
  return (
    <fieldset className="chips">
      <legend>{legend}</legend>
      {hint && <p className="muted">{hint}</p>}
      <div>
        {options.map((o) => (
          <label key={o.key}><input type="checkbox" checked={value.includes(o.key)} onChange={() => toggle(o.key)} /><span>{o.name}</span></label>
        ))}
      </div>
    </fieldset>
  );
}

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/** Zoekt in de ingrediënten die echt in de recepten kunnen zitten. */
export function FoodPicker({ label, hint, value, onChange }: { label: string; hint: string; value: FoodId[]; onChange: (ids: FoodId[]) => void }) {
  const [query, setQuery] = useState('');
  const id = useId();
  const search = plain(query.trim());
  const found = search
    ? (Object.keys(foods) as FoodId[]).filter((f) => !value.includes(f) && plain(`${foodName(f)} ${foodShort(f)}`).includes(search)).slice(0, 8)
    : [];
  return (
    <div className="picker">
      <label htmlFor={id}>{label}</label>
      <p className="muted" id={`${id}-hint`}>{hint}</p>
      {value.length > 0 && (
        <ul className="picked">
          {value.map((f) => (
            <li key={f}>
              <button type="button" onClick={() => onChange(value.filter((v) => v !== f))} aria-label={t('Verwijder {name}', { name: foodName(f) })}>{foodName(f)}<X aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="search">
        <Search aria-hidden="true" />
        <input
          id={id} type="text" autoComplete="off" value={query} aria-describedby={`${id}-hint`} placeholder={t('Zoek een ingrediënt')}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            if (found[0]) {
              onChange([...value, found[0]]);
              setQuery('');
            }
          }}
        />
      </div>
      <div aria-live="polite">
        {search && !found.length && <p className="muted">{t('Niet gevonden. Dan zit het ook niet in onze recepten.')}</p>}
        {found.length > 0 && (
          <ul className="results">
            {found.map((f) => <li key={f}><button type="button" onClick={() => { onChange([...value, f]); setQuery(''); }}>{foodName(f)}</button></li>)}
          </ul>
        )}
      </div>
    </div>
  );
}

export const AllergyNotice = () => (
  <p className="notice">{t('Heb je een allergie? Lees altijd het etiket. Producten verschillen per merk en kunnen sporen bevatten die de app niet kent.')}</p>
);

export function FoodFields({ value, onChange }: { value: FoodPrefs; onChange: (f: FoodPrefs) => void }) {
  const set = (patch: Partial<FoodPrefs>) => onChange({ ...value, ...patch });
  return (
    <>
      <Choice legend={t('Hoe eet je?')} value={value.diet} options={DIETS} onChange={(diet) => set({ diet })} />
      <Chips
        legend={t('Waar kun je niet tegen?')} hint={t('Deze stoffen komen niet in je menu. We vervangen ze of kiezen een ander gerecht.')}
        options={INTOLERANCES} value={value.avoid} onChange={(avoid) => set({ avoid })}
      />
      {value.avoid.length > 0 && <AllergyNotice />}
      <FoodPicker
        label={t('Wat lust je niet?')} hint={t('Of ben je allergisch voor iets anders, zoals appel of banaan? Zet het hier ook bij.')}
        value={value.dislikes} onChange={(dislikes) => set({ dislikes })}
      />
      <Choice
        legend={t('Hoe vaak eet je per dag?')}
        value={String(value.moments) as '3' | '4' | '5'}
        options={[
          { key: '3', name: t('3 keer'), description: t('Alleen de maaltijden') },
          { key: '4', name: t('4 keer'), description: t('Met een vieruurtje') },
          { key: '5', name: t('5 keer'), description: t('Met twee tussendoortjes') },
        ]}
        onChange={(m) => set({ moments: Number(m) as FoodPrefs['moments'] })}
      />
      <Choice
        legend={t('Wil je calorieën zien?')}
        value={value.showKcal ? 'ja' : 'nee'}
        options={[
          { key: 'nee', name: t('Nee, toon alleen de maaltijden'), description: t('De porties blijven op jouw maat') },
          { key: 'ja', name: t('Ja, toon calorieën en eiwit') },
        ]}
        onChange={(k) => set({ showKcal: k === 'ja' })}
      />
    </>
  );
}
