import { Minus, Plus, Share2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FoodId } from '../data/foods';
import { locale, t } from '../i18n';
import { shoppingList, weekMenu, type DayMenu } from '../lib/meals';
import { isCancel, shareText } from '../lib/native';
import { addDays, dayKeyOf, DAYS, fromDateKey, mondayOf, toDateKey, weekdayIndex } from '../lib/program';
import type { MealSlot, Shopping as Prefs } from '../lib/types';
import { useStore } from '../store';

export const MAX_PERSONS = 8;

/** De eerste keer: wil je dit wel? */
function Ask() {
  const { state, update } = useStore();
  const choose = (on: boolean) => update({ shopping: { ...state.shopping, on } });
  return (
    <section className="shop-ask">
      <h2>{t('Wil je een boodschappenlijst?')}</h2>
      <p>{t('De app telt op wat je de komende dagen nodig hebt voor je menu, voor zoveel personen als je wilt. Je kunt dit later altijd wijzigen bij Instellingen.')}</p>
      <div className="btn-row">
        <button className="btn" onClick={() => choose(false)}>{t('Nee, bedankt')}</button>
        <button className="btn primary" onClick={() => choose(true)}>{t('Maak mijn lijst')}</button>
      </div>
    </section>
  );
}

export function Shopping({ kcal }: { kcal: number }) {
  const { state, today, todayKey, update } = useStore();
  const [message, setMessage] = useState('');
  const { food, custom, shopping } = state;
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const keys = week.map(toDateKey);
  // Zijn alle dagen van de vorige lijst voorbij, dan begint er vanzelf een nieuwe.
  const kept = shopping.days.filter((d) => d >= todayKey);
  const stale = shopping.days.length > 0 && kept.length === 0;
  const days = shopping.days.length && !stale ? kept : keys;
  const have = stale ? [] : shopping.have;
  const save = (patch: Partial<Prefs>) => { setMessage(''); update({ shopping: { ...shopping, days, have, ...patch } }); };

  const eaten = state.meals[todayKey];
  const groups = useMemo(() => {
    const menus = new Map<string, ReturnType<typeof weekMenu>>();
    return shoppingList(days.map((key): { menu: DayMenu; eaten?: MealSlot[] } => {
      const date = fromDateKey(key), monday = toDateKey(mondayOf(date));
      if (!menus.has(monday)) menus.set(monday, weekMenu(food, custom, monday));
      return { menu: menus.get(monday)![dayKeyOf(date)], eaten: key === todayKey ? eaten : undefined };
    }), kcal, shopping.persons);
  }, [days.join(), food, custom, kcal, shopping.persons, eaten, todayKey, state.lang]);

  if (shopping.on === null) return <Ask />;

  const items = groups.flatMap((g) => g.items);
  const left = items.filter((i) => !have.includes(i.food));
  const toggle = (key: string) => {
    const next = days.includes(key) ? days.filter((d) => d !== key) : [...days, key].sort();
    if (next.length) save({ days: next });
  };
  const tick = (id: FoodId) => save({ have: have.includes(id) ? have.filter((x) => x !== id) : [...have, id] });

  const share = async () => {
    const short = (key: string) => fromDateKey(key).toLocaleDateString(locale(), { day: 'numeric', month: 'long' });
    const who = shopping.persons === 1 ? t('Boodschappen voor 1 persoon') : t('Boodschappen voor {n} personen', { n: shopping.persons });
    const lines = groups.map((g) => ({ ...g, items: g.items.filter((i) => !have.includes(i.food)) })).filter((g) => g.items.length)
      .map((g) => [g.name, ...g.items.map((i) => `- ${i.text}`)].join('\n'));
    const first = short(days[0]), last = short(days.at(-1)!);
    try {
      const result = await shareText([`${who}, ${first === last ? first : `${first} – ${last}`}`, ...lines].join('\n\n'));
      if (result === 'copied') setMessage(t('Lijst gekopieerd. Plak hem waar je wilt.'));
    } catch (error) {
      if (!isCancel(error)) setMessage(t('Delen lukt niet op dit toestel.'));
    }
  };

  return (
    <section className="shop">
      <div className="persons">
        <span id="personen">{t('Voor hoeveel personen?')}</span>
        <div role="group" aria-labelledby="personen">
          <button className="icon-btn" aria-label={t('Eén persoon minder')} disabled={shopping.persons <= 1} onClick={() => save({ persons: shopping.persons - 1 })}><Minus aria-hidden="true" /></button>
          <output aria-live="polite">{shopping.persons}</output>
          <button className="icon-btn" aria-label={t('Eén persoon meer')} disabled={shopping.persons >= MAX_PERSONS} onClick={() => save({ persons: shopping.persons + 1 })}><Plus aria-hidden="true" /></button>
        </div>
      </div>
      {shopping.persons > 1 && <p className="muted">{t('Iedereen krijgt jouw portie. Eten er kinderen mee, koop dan gerust wat minder.')}</p>}
      <fieldset className="day-picker">
        <legend>{t('Voor welke dagen?')}</legend>
        <div>
          {week.map((date, i) => {
            const day = DAYS[weekdayIndex(date)];
            return <label key={keys[i]}><input type="checkbox" checked={days.includes(keys[i])} onChange={() => toggle(keys[i])} /><span><abbr title={i === 0 ? t('Vandaag') : day.name}>{day.short}</abbr></span></label>;
          })}
        </div>
      </fieldset>
      <div className="shop-head">
        <p aria-live="polite"><strong>{left.length === 0 ? t('Je hebt alles') : left.length === 1 ? t('Nog 1 product') : t('Nog {n} producten', { n: left.length })}</strong></p>
        <button className="btn small" disabled={left.length === 0} onClick={share}><Share2 aria-hidden="true" /> {t('Deel de lijst')}</button>
      </div>
      <p role="status" className="status">{message}</p>
      {groups.map((g) => (
        <div key={g.name} className="aisle">
          <h2>{g.name}</h2>
          {g.pantry && <p className="muted">{t('Je hebt er maar een beetje van nodig.')}</p>}
          <ul className="shopping">
            {g.items.map((item) => (
              <li key={item.food}>
                <label><input type="checkbox" checked={have.includes(item.food)} onChange={() => tick(item.food)} /><span>{item.text}{item.detail && <small>{item.detail}</small>}</span></label>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <button className="btn wide" onClick={() => save({ days: keys, have: [] })}>{t('Begin een nieuwe lijst')}</button>
    </section>
  );
}
