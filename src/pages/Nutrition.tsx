import { useState } from 'react';
import { Link } from 'react-router';
import { menus } from '../data/meals';
import { dailyTarget, GOALS, portionFactor, scaleMeal, shoppingList, SLOTS, TIPS } from '../lib/nutrition';
import { dayKeyOf, dayName, DAYS } from '../lib/program';
import type { DayKey } from '../lib/types';
import { useStore } from '../store';

export function Nutrition() {
  const { state, today, todayKey, toggleMeal } = useStore();
  const current = dayKeyOf(today);
  const [day, setDay] = useState<DayKey>(current);
  const [view, setView] = useState<'menu' | 'list'>('menu');
  const target = dailyTarget(state.profile);
  const factor = portionFactor(menus[day], target.kcal);
  const eaten = state.meals[todayKey] ?? [];
  const goal = GOALS.find((g) => g.key === state.profile.goal)!;

  return (
    <div className="page">
      <h1>Voeding</h1>
      <section className="target" aria-label="Je dagelijkse doel">
        <p className="kcal"><strong>{target.kcal.toLocaleString('nl-BE')}</strong> kcal per dag</p>
        <dl>
          <div><dt>Eiwit</dt><dd>{target.protein} g</dd></div>
          <div><dt>Koolhydraten</dt><dd>{target.carbs} g</dd></div>
          <div><dt>Vet</dt><dd>{target.fat} g</dd></div>
        </dl>
        <p className="muted">Berekend voor {Math.round(state.profile.weight)} kg en je doel: {goal.name.toLowerCase()}. <Link to="/settings">Pas je profiel aan</Link></p>
        {target.note && <p className="notice">{target.note}</p>}
      </section>

      <div className="tabs" role="group" aria-label="Weergave">
        <button aria-pressed={view === 'menu'} onClick={() => setView('menu')}>Menu per dag</button>
        <button aria-pressed={view === 'list'} onClick={() => setView('list')}>Boodschappen</button>
      </div>

      {view === 'menu' ? (
        <>
          <div className="day-tabs" role="group" aria-label="Kies een dag">
            {DAYS.map((d) => (
              <button key={d.key} aria-pressed={day === d.key} aria-label={d.name} onClick={() => setDay(d.key)}>{d.short}</button>
            ))}
          </div>
          <h2>{day === current ? 'Vandaag' : dayName(day)}</h2>
          <p className="muted">{factor === 1 ? 'De porties passen bij jouw doel.' : `Porties ${factor > 1 ? 'vergroot' : 'verkleind'} naar ${Math.round(factor * 100)}% voor jouw doel.`}</p>
          <ul className="meals">
            {SLOTS.map((s) => {
              const meal = scaleMeal(menus[day][s.key], factor);
              return (
                <li key={s.key}>
                  <p className="slot">{s.name}, {s.time}</p>
                  <h3>{meal.name}</h3>
                  <p className="items">{meal.items.join(', ')}</p>
                  <p className="macros"><strong>{meal.kcal} kcal</strong> {meal.protein} g eiwit, {meal.carbs} g koolhydraten, {meal.fat} g vet</p>
                  {day === current && (
                    <label className="check"><input type="checkbox" checked={eaten.includes(s.key)} onChange={() => toggleMeal(s.key)} /> Gegeten</label>
                  )}
                </li>
              );
            })}
          </ul>
          <h2>Goed om te weten</h2>
          <ul className="tips">{TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
        </>
      ) : (
        <Shopping kcal={target.kcal} />
      )}
    </div>
  );
}

function Shopping({ kcal }: { kcal: number }) {
  const [days, setDays] = useState<DayKey[]>(DAYS.map((d) => d.key));
  const [have, setHave] = useState<Set<string>>(new Set());
  const toggle = (key: DayKey) => setDays(days.includes(key) ? days.filter((d) => d !== key) : [...days, key]);
  const items = shoppingList(days, kcal);
  return (
    <section>
      <fieldset className="day-picker">
        <legend>Voor welke dagen?</legend>
        <div>
          {DAYS.map((d) => (
            <label key={d.key}><input type="checkbox" checked={days.includes(d.key)} onChange={() => toggle(d.key)} /><span><abbr title={d.name}>{d.short}</abbr></span></label>
          ))}
        </div>
      </fieldset>
      {items.length === 0 ? <p>Kies minstens één dag om je lijst te zien.</p> : (
        <ul className="shopping">
          {items.map((item) => (
            <li key={item}>
              <label><input type="checkbox" checked={have.has(item)} onChange={() => { const next = new Set(have); if (!next.delete(item)) next.add(item); setHave(next); }} /><span>{item}</span></label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
