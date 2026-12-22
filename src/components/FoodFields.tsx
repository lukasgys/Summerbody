import { Search, X } from 'lucide-react';
import { localize, t } from '../i18n';
import { useId, useState } from 'react';
import { ALLERGENS, foods, type FoodId } from '../data/foods';
import { ALIASES, GROUPS } from '../data/related';
import { DIETS, isBlocked } from '../lib/meals';
import { foodForms, foodName, foodShort } from '../lib/foodText';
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

/** Zoekt op het hele woord, en pas als dat niets geeft zonder meervoud: 'wortels' vindt wortel. */
function search<T>(list: T[], text: (item: T) => string, word: string): T[] {
  const find = (part: string) => list.filter((item) => plain(text(item)).includes(part));
  const exact = find(word);
  const short = word.replace(/'?s$|en$|n$/, '');
  return exact.length || short.length < 3 ? exact : find(short);
}

/** Zoekt in de ingrediënten die echt in de recepten kunnen zitten. `groups` biedt ook hele soorten aan, `eats` verbergt wat iemand niet eet. */
export function FoodPicker({ label, hint, value, onChange, groups = false, eats }: {
  label: string; hint: string; value: FoodId[]; onChange: (ids: FoodId[]) => void; groups?: boolean; eats?: FoodPrefs;
}) {
  const [query, setQuery] = useState('');
  const id = useId();
  const word = plain(query.trim());
  const foundGroups = groups && word ? search(GROUPS, (g) => g.name, word) : [];
  const direct = word ? search(Object.keys(foods) as FoodId[], (f) => `${foodName(f)} ${foodShort(f)} ${foodForms(f)} ${ALIASES[f] ?? ''}`, word) : [];
  // 'vis' toont ook de vissoorten zelf.
  const all = [...new Set([...direct, ...foundGroups.flatMap((g) => g.foods)])];
  const offered = foundGroups.filter((g) => !g.foods.every((f) => value.includes(f)));
  const found = all.filter((f) => !value.includes(f) && !(eats && isBlocked(f, eats))).slice(0, 8);
  // Een volledig gekozen soort staat er als één knop.
  const whole = groups ? GROUPS.filter((g) => g.foods.every((f) => value.includes(f))) : [];
  const loose = value.filter((f) => !whole.some((g) => g.foods.includes(f)));
  const pick = (ids: FoodId[]) => { onChange([...new Set([...value, ...ids])]); setQuery(''); };
  const drop = (ids: FoodId[]) => {
    const kept = new Set(whole.filter((g) => g.foods !== ids).flatMap((g) => g.foods));
    onChange(value.filter((v) => !ids.includes(v) || kept.has(v)));
  };
  const nothing = !all.length ? t('Niet gevonden. Dan zit het ook niet in onze recepten.')
    : all.every((f) => value.includes(f)) ? t('Dat staat al in je lijst.')
      : t('Dit eet je niet volgens je voorkeuren.');
  return (
    <div className="picker">
      <label htmlFor={id}>{label}</label>
      <p className="muted" id={`${id}-hint`}>{hint}</p>
      {value.length > 0 && (
        <ul className="picked">
          {whole.map((g) => (
            <li key={g.key}><button type="button" onClick={() => drop(g.foods)} aria-label={t('Verwijder {name}', { name: g.name })}>{g.name}<X aria-hidden="true" /></button></li>
          ))}
          {loose.map((f) => (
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
            if (offered[0]) pick(offered[0].foods);
            else if (found[0]) pick([found[0]]);
          }}
        />
      </div>
      <div aria-live="polite">
        {word && !found.length && !offered.length && <p className="muted">{nothing}</p>}
        {found.length + offered.length > 0 && (
          <ul className="results">
            {offered.map((g) => <li key={g.key}><button type="button" onClick={() => pick(g.foods)}><strong>{g.name}</strong></button></li>)}
            {found.map((f) => <li key={f}><button type="button" onClick={() => pick([f])}>{foodName(f)}</button></li>)}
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
        label={t('Wat lust je niet?')} hint={t('Kies een ingrediënt of een hele soort, zoals vis. Ben je allergisch voor iets anders, zoals appel? Zet het hier ook bij.')}
        value={value.dislikes} onChange={(dislikes) => set({ dislikes })} groups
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
