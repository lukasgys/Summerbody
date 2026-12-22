import { ChevronRight, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ALLERGENS } from '../data/foods';
import { DIETS, options, shoppingList, slotsFor, swapKey, type WeekMenu } from '../lib/meals';
import { GOALS, SLOTS, TIPS } from '../lib/nutrition';
import { SHOW_CUSTOM } from '../lib/plus';
import { dayKeyOf, dayName, DAYS } from '../lib/program';
import type { DayKey, FoodPrefs, MealSlot } from '../lib/types';
import { useMenu } from '../lib/useMenu';
import { useStore } from '../store';

/** "Vegetarisch, zonder lactose en noten" */
export function summary(food: FoodPrefs): string {
  const names = food.avoid.map((a) => (a === 'lactose' ? 'lactose' : ALLERGENS.find((x) => x.key === a)!.name.toLowerCase()));
  const parts = [
    ...(food.diet === 'alles' ? [] : [DIETS.find((d) => d.key === food.diet)!.name]),
    ...(names.length ? [`zonder ${new Intl.ListFormat('nl').format(names)}`] : []),
    ...(food.dislikes.length ? [`${food.dislikes.length} ${food.dislikes.length === 1 ? 'ingrediënt' : 'ingrediënten'} overgeslagen`] : []),
  ].join(', ');
  return parts ? parts[0].toUpperCase() + parts.slice(1) : 'Je eet alles';
}

export function Nutrition() {
  const { state, today, todayKey, toggleMeal, update, plus } = useStore();
  const current = dayKeyOf(today);
  const [day, setDay] = useState<DayKey>(current);
  const [view, setView] = useState<'menu' | 'list'>('menu');
  const { target, week, plates, monday, isCustom } = useMenu(day);
  const { food, custom } = state;
  const eaten = state.meals[todayKey] ?? [];
  const goal = GOALS.find((g) => g.key === state.profile.goal)!;
  const slots = SLOTS.filter((s) => slotsFor(food.moments).includes(s.key));
  const total = Object.values(plates).reduce((n, p) => n + p.kcal, 0);

  const swap = (slot: MealSlot) => {
    const list = options(slot, food).sort((a, b) => a.id.localeCompare(b.id));
    const others = Object.entries(week[day]).filter(([s]) => s !== slot).map(([, d]) => d.id);
    const index = list.findIndex((d) => d.id === week[day][slot]?.id);
    const next = [...list.slice(index + 1), ...list.slice(0, index)].find((d) => !others.includes(d.id));
    if (next) update({ food: { ...food, swaps: { ...food.swaps, [swapKey(day, slot, isCustom, monday)]: next.id } } });
  };

  return (
    <div className="page">
      <h1>Voeding</h1>
      <section className="target" aria-label="Jouw voorkeuren">
        {food.showKcal ? (
          <>
            <p className="kcal"><strong>{target.kcal.toLocaleString('nl-BE')}</strong> kcal per dag</p>
            <dl>
              <div><dt>Eiwit</dt><dd>{target.protein} g</dd></div>
              <div><dt>Koolhydraten</dt><dd>{target.carbs} g</dd></div>
              <div><dt>Vet</dt><dd>{target.fat} g</dd></div>
            </dl>
            <p className="muted">Een richtlijn voor {Math.round(state.profile.weight)} kg en je doel: {goal.name.toLowerCase()}.</p>
          </>
        ) : (
          <p><strong>{food.moments} eetmomenten per dag.</strong> De porties passen bij jou. Heb je meer of minder honger, volg dan gerust je gevoel.</p>
        )}
        {target.note && <p className="notice">{target.note}</p>}
        <Link className="row-link" to="/eetvoorkeuren">
          <span><strong>Allergieën en voorkeuren</strong><small>{summary(food)}</small></span><ChevronRight aria-hidden="true" />
        </Link>
        {SHOW_CUSTOM && <Link className="row-link" to="/eigen-schema">
          <span><strong>Eigen voedingsschema</strong><small>{isCustom ? 'Staat aan, elke week nieuw' : plus ? 'Staat uit' : 'Laat een schema maken met wat jij graag eet'}</small></span><ChevronRight aria-hidden="true" />
        </Link>}
      </section>

      <div className="tabs" role="group" aria-label="Weergave">
        <button aria-pressed={view === 'menu'} onClick={() => setView('menu')}>Menu per dag</button>
        <button aria-pressed={view === 'list'} onClick={() => setView('list')}>Boodschappen</button>
      </div>

      {view === 'menu' ? (
        <>
          <div className="day-tabs" role="group" aria-label="Kies een dag">
            {DAYS.map((d) => (
              <button key={d.key} aria-pressed={day === d.key} onClick={() => setDay(d.key)}><abbr title={d.name}>{d.short}</abbr></button>
            ))}
          </div>
          <h2>{day === current ? 'Vandaag' : dayName(day)}</h2>
          {food.showKcal && <p className="muted">Samen ongeveer {total.toLocaleString('nl-BE')} kcal.</p>}
          {food.showKcal && total < target.kcal * 0.9 && (
            <p className="notice">Dit is minder dan je nodig hebt. Voeg een eetmoment toe bij je voorkeuren.</p>
          )}
          <ul className="meals">
            {slots.map((s) => {
              const meal = plates[s.key];
              if (!meal) return (
                <li key={s.key}>
                  <p className="slot">{s.name}</p>
                  <p>Geen gerecht past bij al je voorkeuren. <Link to="/eetvoorkeuren">Bekijk je voorkeuren</Link></p>
                </li>
              );
              return (
                <li key={s.key}>
                  <div className="meal-head">
                    <div><p className="slot">{s.name}{meal.minutes > 5 && `, ${meal.minutes} min`}</p><h3 aria-live="polite">{meal.name}</h3></div>
                    <button className="btn small swap" onClick={() => swap(s.key)} aria-label={`Iets anders in plaats van ${meal.name}`}><RefreshCw aria-hidden="true" /> Iets anders</button>
                  </div>
                  <p className="items">{meal.items.join(', ')}</p>
                  {food.showKcal && <p className="macros"><strong>{meal.kcal} kcal</strong> {meal.protein} g eiwit, {meal.carbs} g koolhydraten, {meal.fat} g vet</p>}
                  {meal.steps.length > 0 && (
                    <details className="easier">
                      <summary>Zo maak je het</summary>
                      <ol className="steps">{meal.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                    </details>
                  )}
                  {day === current && (
                    <label className="check"><input type="checkbox" checked={eaten.includes(s.key)} onChange={() => toggleMeal(s.key)} /> Gegeten</label>
                  )}
                </li>
              );
            })}
          </ul>
          <h2>Goed om te weten</h2>
          <ul className="tips">
            {food.avoid.length > 0 && <li>Lees bij een allergie altijd het etiket. De app kent niet elk merk en geen sporen.</li>}
            {TIPS.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </>
      ) : (
        <Shopping week={week} kcal={target.kcal} persons={isCustom ? custom.persons : 1} />
      )}
    </div>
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
        <legend>Voor welke dagen?</legend>
        <div>
          {DAYS.map((d) => (
            <label key={d.key}><input type="checkbox" checked={days.includes(d.key)} onChange={() => toggle(d.key)} /><span><abbr title={d.name}>{d.short}</abbr></span></label>
          ))}
        </div>
      </fieldset>
      {persons > 1 && <p className="muted aisle">Voor {persons} personen.</p>}
      {groups.length === 0 ? <p className="aisle">Kies minstens één dag om je lijst te zien.</p> : groups.map((g) => (
        <div key={g.name} className="aisle">
          <h3>{g.name}</h3>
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
