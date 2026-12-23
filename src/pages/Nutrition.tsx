import { PageHead } from '../components/Scene';
import { ChevronRight, Heart, RefreshCw } from 'lucide-react';
import { locale, t, td } from '../i18n';
import { useState } from 'react';
import { Link } from 'react-router';
import { ALLERGENS } from '../data/foods';
import { useLayer, usePlace } from '../lib/back';
import { DIETS, isBlocked, options, shoppingList, slotsFor, swapKey, type WeekMenu } from '../lib/meals';
import { GOALS, SLOTS, TIP_FOODS, TIPS } from '../lib/nutrition';
import { dayKeyOf, dayName, DAYS } from '../lib/program';
import type { DayKey, FoodPrefs, MealSlot } from '../lib/types';
import { useMenu } from '../lib/useMenu';
import { useStore } from '../store';

/** "Vegetarisch, zonder lactose en noten" */
export function summary(food: FoodPrefs): string {
  const names = food.avoid.map((a) => ((a === 'lactose' ? t('Lactose') : ALLERGENS.find((x) => x.key === a)!.name).toLowerCase()));
  const parts = [
    ...(food.diet === 'alles' ? [] : [DIETS.find((d) => d.key === food.diet)!.name]),
    ...(names.length ? [t('zonder {list}', { list: new Intl.ListFormat(locale()).format(names) })] : []),
    ...(food.dislikes.length ? [food.dislikes.length === 1 ? t('1 ingrediënt overgeslagen') : t('{n} ingrediënten overgeslagen', { n: food.dislikes.length })] : []),
  ].join(', ');
  return parts ? parts[0].toUpperCase() + parts.slice(1) : t('Je eet alles');
}

export function Nutrition() {
  const { state, today, todayKey, toggleMeal, update } = useStore();
  const current = dayKeyOf(today);
  const [day, setDay] = usePlace<DayKey>('day', current);
  const [list, openList, closeList] = useLayer<boolean>('list');
  const { target, week, plates, monday, isCustom } = useMenu(day);
  const { food, custom } = state;
  const eaten = state.meals[todayKey] ?? [];
  const goal = GOALS.find((g) => g.key === state.profile.goal)!;
  const slots = SLOTS.filter((s) => slotsFor(food.moments).includes(s.key));
  const total = Object.values(plates).reduce((n, p) => n + p.kcal, 0);

  const like = (id: string) => {
    const { [id]: was, ...rest } = food.liked;
    update({ food: { ...food, liked: was ? rest : { ...rest, [id]: monday } } });
  };

  const swap = (slot: MealSlot) => {
    const list = options(slot, food).sort((a, b) => a.id.localeCompare(b.id));
    const others = Object.entries(week[day]).filter(([s]) => s !== slot).map(([, d]) => d.id);
    const index = list.findIndex((d) => d.id === week[day][slot]?.id);
    const next = [...list.slice(index + 1), ...list.slice(0, index)].find((d) => !others.includes(d.id));
    if (next) update({ food: { ...food, swaps: { ...food.swaps, [swapKey(day, slot, isCustom, monday)]: next.id } } });
  };

  return (
    <>
    <PageHead title={t('Voeding')} />
    <div className="page">
      <div className="tabs" role="group" aria-label={t('Weergave')}>
        <button aria-pressed={!list} onClick={() => list && closeList()}>{t('Menu per dag')}</button>
        <button aria-pressed={!!list} onClick={() => list || openList(true)}>{t('Boodschappen')}</button>
      </div>

      {!list ? (
        <>
          <div className="day-tabs" role="group" aria-label={t('Kies een dag')}>
            {DAYS.map((d) => (
              <button key={d.key} aria-pressed={day === d.key} onClick={() => setDay(d.key)}><abbr title={d.name}>{d.short}</abbr></button>
            ))}
          </div>
          <h2>{day === current ? t('Vandaag') : dayName(day)}</h2>
          {food.showKcal && <p className="muted">{t('Samen ongeveer {n} kcal.', { n: total.toLocaleString(locale()) })}</p>}
          {food.showKcal && total < target.kcal * 0.9 && (
            <p className="notice">{t('Dit is minder dan je nodig hebt. Voeg een eetmoment toe bij je voorkeuren.')}</p>
          )}
          <ul className="meals">
            {slots.map((s) => {
              const meal = plates[s.key];
              if (!meal) return (
                <li key={s.key}>
                  <p className="slot">{s.name}</p>
                  <p>{t('Geen gerecht past bij al je voorkeuren.')} <Link to="/eetvoorkeuren">{t('Bekijk je voorkeuren')}</Link></p>
                </li>
              );
              return (
                <li key={s.key}>
                  <div className="meal-head">
                    <div><p className="slot">{s.name}{meal.minutes > 5 && `, ${meal.minutes} min`}</p><h3 aria-live="polite">{meal.name}</h3></div>
                    <button className="icon-btn like" aria-pressed={meal.id in food.liked} aria-label={t('{name} als favoriet', { name: meal.name })} onClick={() => like(meal.id)}><Heart aria-hidden="true" /></button>
                    <button className="btn small swap" onClick={() => swap(s.key)} aria-label={t('Iets anders in plaats van {name}', { name: meal.name })}><RefreshCw aria-hidden="true" /> {t('Iets anders')}</button>
                  </div>
                  {food.liked[meal.id] === monday && <p className="muted" role="status">{t('Vanaf volgende week vaker in je menu.')}</p>}
                  <details className="easier recipe">
                    <summary>{t('Wat heb je nodig?')}</summary>
                    <p className="items">{meal.items.join(', ')}</p>
                    {food.showKcal && <p className="macros"><strong>{meal.kcal} kcal</strong> {t('{p} g eiwit, {c} g koolhydraten, {f} g vet', { p: meal.protein, c: meal.carbs, f: meal.fat })}</p>}
                    {meal.steps.length > 0 && (
                      <>
                        <h4>{t('Zo maak je het')}</h4>
                        <ol className="steps">{meal.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                      </>
                    )}
                  </details>
                  {day === current && (
                    <label className="check"><input type="checkbox" checked={eaten.includes(s.key)} onChange={() => toggleMeal(s.key)} /> {t('Gegeten')}</label>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <Shopping week={week} kcal={target.kcal} persons={isCustom ? custom.persons : 1} />
      )}

      <h2>{t('Jouw voorkeuren')}</h2>
      <section className="target" aria-label={t('Jouw voorkeuren')}>
        {food.showKcal ? (
          <>
            <p className="kcal"><strong>{target.kcal.toLocaleString(locale())}</strong> {t('kcal per dag')}</p>
            <dl>
              <div><dt>{t('Eiwit')}</dt><dd>{target.protein} g</dd></div>
              <div><dt>{t('Koolhydraten')}</dt><dd>{target.carbs} g</dd></div>
              <div><dt>{t('Vet')}</dt><dd>{target.fat} g</dd></div>
            </dl>
            <p className="muted">{t('Een richtlijn voor {kg} kg en je doel: {goal}.', { kg: Math.round(state.profile.weight), goal: goal.name.toLowerCase() })}</p>
          </>
        ) : (
          <p><strong>{t('{n} eetmomenten per dag.', { n: food.moments })}</strong> {t('De porties passen bij jou. Heb je meer of minder honger, volg dan gerust je gevoel.')}</p>
        )}
        {target.note && <p className="notice">{target.note}</p>}
        <Link className="row-link" to="/eetvoorkeuren">
          <span><strong>{t('Allergieën en voorkeuren')}</strong><small>{summary(food)}</small></span><ChevronRight aria-hidden="true" />
        </Link>
        <Link className="row-link" to="/eigen-schema">
          <span><strong>{t('Eigen voedingsschema')}</strong><small>{isCustom ? t('Staat aan, elke week nieuw') : t('Laat een schema maken met wat jij graag eet')}</small></span><ChevronRight aria-hidden="true" />
        </Link>
      </section>

      {!list && (
        <>
          <h2>{t('Goed om te weten')}</h2>
          <ul className="tips">
            {food.avoid.length > 0 && <li>{t('Lees bij een allergie altijd het etiket. De app kent niet elk merk en geen sporen.')}</li>}
            {TIPS.filter((tip) => !TIP_FOODS[tip]?.some((id) => isBlocked(id, food))).map((tip) => <li key={tip}>{td(tip)}</li>)}
          </ul>
        </>
      )}
    </div>
    </>
  );
}

function Shopping({ week, kcal, persons }: { week: WeekMenu; kcal: number; persons: number }) {
  const [days, setDays] = useState<DayKey[]>(DAYS.map((d) => d.key));
  const [have, setHave] = useState<Set<string>>(new Set());
  const toggle = (key: DayKey) => setDays(days.includes(key) ? days.filter((d) => d !== key) : [...days, key]);
  const groups = shoppingList(week, days, kcal, persons);
  return (
    <section>
      <fieldset className="day-picker">
        <legend>{t('Voor welke dagen?')}</legend>
        <div>
          {DAYS.map((d) => (
            <label key={d.key}><input type="checkbox" checked={days.includes(d.key)} onChange={() => toggle(d.key)} /><span><abbr title={d.name}>{d.short}</abbr></span></label>
          ))}
        </div>
      </fieldset>
      {persons > 1 && <p className="muted aisle">{t('Voor {n} personen.', { n: persons })}</p>}
      {groups.length === 0 ? <p className="aisle">{t('Kies minstens één dag om je lijst te zien.')}</p> : groups.map((g) => (
        <div key={g.name} className="aisle">
          <h2>{g.name}</h2>
          <ul className="shopping">
            {g.items.map((item) => (
              <li key={item.food}>
                <label><input type="checkbox" checked={have.has(item.food)} onChange={() => { const next = new Set(have); if (!next.delete(item.food)) next.add(item.food); setHave(next); }} /><span>{item.text}</span></label>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
