import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { t, td, type Key } from '../i18n';
import { Link, useNavigate } from 'react-router';
import { AllergyNotice, FoodFields, FoodPicker } from '../components/FoodFields';
import { Choice, Range } from '../components/fields';
import { isCancel, ANDROID } from '../lib/native';
import { adapt, isBlocked, plate, portionFactor, weekMenu } from '../lib/meals';
import { recipes } from '../data/recipes';
import { dailyTarget, SLOTS } from '../lib/nutrition';
import { mondayOf, toDateKey } from '../lib/program';
import { buyPlus, checkPlus, plusPrice } from '../lib/plus';
import type { CustomPlan } from '../lib/types';
import { useStore } from '../store';

export function FoodPreferences() {
  const { state, update } = useStore();
  const navigate = useNavigate();
  const [food, setFood] = useState(state.food);
  const favorites = recipes.filter((r) => r.id in food.liked).flatMap((r) => adapt(r, food) ?? []);
  return (
    <div className="page narrow">
      <Link className="back" to="/nutrition">{t('Terug naar voeding')}</Link>
      <h1>{t('Allergieën en voorkeuren')}</h1>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); update({ food }); navigate('/nutrition'); }}>
        <FoodFields value={food} onChange={setFood} />
        <fieldset className="picker">
          <legend>{t('Favoriete gerechten')}</legend>
          <p className="muted">{favorites.length ? t('Deze komen vaker in je menu.') : t('Tik bij Voeding op het hartje van een gerecht om het vaker te eten.')}</p>
          {favorites.length > 0 && (
            <div className="picked">
              {favorites.map(({ id, name }) => (
                <button key={id} type="button" aria-label={t('{name} weghalen', { name })} onClick={() => { const { [id]: _, ...liked } = food.liked; setFood({ ...food, liked }); }}>{name} <X aria-hidden="true" /></button>
              ))}
            </div>
          )}
        </fieldset>
        <div className="save-bar">
          <button type="button" className="btn" onClick={() => navigate('/nutrition')}>{t('Annuleer')}</button>
          <button className="btn primary">{t('Pas mijn menu aan')}</button>
        </div>
      </form>
    </div>
  );
}

const FEATURES: Key[] = [
  'Vaker wat jij graag eet, en elke week een nieuw schema',
  'Alleen gerechten die passen in jouw tijd',
  'Eén keer koken voor twee dagen, als je dat wilt',
  'Boodschappen voor 1 tot 6 personen',
];

export function CustomPlanPage() {
  const { state, today, plus, setPlus, update } = useStore();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<CustomPlan>(state.custom);
  const [price, setPrice] = useState<string>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<CustomPlan>) => setPlan({ ...plan, ...patch });

  useEffect(() => {
    if (!plus) plusPrice().then(setPrice);
  }, [plus]);

  const preview = useMemo(() => {
    const menu = weekMenu(state.food, { ...plan, on: true }, true, toDateKey(mondayOf(today))).monday;
    const factor = portionFactor(menu, dailyTarget(state.profile).kcal);
    return SLOTS.filter((s) => menu[s.key]).map((s) => ({ slot: s.name, meal: plate(menu[s.key]!, factor) }));
  }, [state.food, state.profile, state.lang, plan, today]);

  const run = async (action: () => Promise<boolean>, none: string) => {
    setBusy(true);
    setMessage('');
    try {
      const ok = await action();
      setPlus(ok);
      setMessage(ok ? t('Je eigen voedingsschema staat open.') : none);
    } catch (error) {
      if (!isCancel(error)) setMessage(t('De aankoop is niet gelukt. Er is niets veranderd. Probeer het later opnieuw.'));
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    update({ custom: { ...plan, on: true } });
    navigate('/nutrition');
  };

  return (
    <div className="page narrow">
      <Link className="back" to="/nutrition">{t('Terug naar voeding')}</Link>
      <h1>{t('Eigen voedings\u00adschema')}</h1>
      <p className="lead">{t('Een weekschema met wat jij graag eet. Je allergieën en voorkeuren tellen altijd mee.')}</p>

      {!plus && (
        <section className="offer" aria-label={t('Wat je krijgt')}>
          <ul className="tips">{FEATURES.map((f) => <li key={f}>{td(f)}</li>)}</ul>
          {ANDROID ? (
            <>
              <button className="btn primary wide" disabled={busy || !price} onClick={() => run(buyPlus, t('Je betaling loopt nog. Het schema gaat open zodra Google ze bevestigt.'))}>
                {price ? t('Koop voor {price}', { price }) : t('De winkel is nu niet bereikbaar')}
              </button>
              <p className="muted">{t('Je betaalt één keer via Google Play. Het is geen abonnement.')}</p>
              <button className="link" disabled={busy} onClick={() => run(checkPlus, t('Geen eerdere aankoop gevonden op dit Google-account.'))}>{t('Ik heb dit al gekocht')}</button>
            </>
          ) : (
            <p className="notice">{t('Dit schema kopen kan alleen in de Android-app, zodra die in Google Play staat. Hieronder zie je alvast hoe het werkt.')}</p>
          )}
          <p className="muted">{t('Het gewone weekmenu blijft gratis, ook met allergieën en andere voorkeuren.')}</p>
        </section>
      )}
      <p role="status" className="status">{message}</p>

      <form className="stack" onSubmit={(e) => { e.preventDefault(); if (plus) save(); }}>
        <FoodPicker label={t('Wat eet je graag?')} hint={t('Kies een paar ingrediënten. Die komen vaker terug.')} eats={state.food} value={plan.favorites.filter((f) => !isBlocked(f, state.food))} onChange={(favorites) => set({ favorites })} />
        <Choice
          legend={t('Hoeveel tijd heb je om te koken?')} value={String(plan.maxMinutes) as '15' | '30' | '60'}
          options={[
            { key: '15', name: t('Zo weinig mogelijk'), description: t('Avondeten duurt minstens 20 minuten') },
            { key: '30', name: t('Tot een half uur') },
            { key: '60', name: t('Ik neem mijn tijd') },
          ]}
          onChange={(m) => set({ maxMinutes: Number(m) as CustomPlan['maxMinutes'] })}
        />
        <fieldset className="checks">
          <legend>{t('Makkelijker maken')}</legend>
          <label className="check"><input type="checkbox" checked={plan.cookTwice} onChange={(e) => set({ cookTwice: e.target.checked })} /> {t('Eén keer koken voor twee dagen')}</label>
          <label className="check"><input type="checkbox" checked={plan.sameBreakfast} onChange={(e) => set({ sameBreakfast: e.target.checked })} /> {t('Elke dag hetzelfde ontbijt')}</label>
        </fieldset>
        <Range label={t('Boodschappen voor')} value={plan.persons} unit={plan.persons === 1 ? t('persoon') : t('personen')} min={1} max={6} onChange={(persons) => set({ persons })} />

        <section className="target preview-day" aria-live="polite">
          <h2>{plus ? t('Zo ziet je maandag eruit') : t('Voorbeeld van een maandag')}</h2>
          <ul>{preview.map(({ slot, meal }) => <li key={slot}><small>{slot}</small>{meal.name}</li>)}</ul>
          <button type="button" className="btn small" onClick={() => set({ seed: plan.seed + 1 })}>{t('Maak een ander voorstel')}</button>
        </section>
        {state.food.avoid.length > 0 && <AllergyNotice />}
        {plus && (
          <div className="btn-row">
            {state.custom.on && <button type="button" className="btn" onClick={() => { update({ custom: { ...plan, on: false } }); navigate('/nutrition'); }}>{t('Gebruik het gewone menu')}</button>}
            <button className="btn primary">{t('Gebruik dit schema')}</button>
          </div>
        )}
      </form>
      <p className="muted">{t('Dit is geen dieetadvies. Heb je een aandoening of volg je een dieet op doktersadvies, praat dan met een diëtist.')}</p>
    </div>
  );
}
