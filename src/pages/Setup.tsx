import { BEGINNER, NORMAL } from '../data/ladder';
import { startLadder } from '../lib/climb';
import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { FoodFields } from '../components/FoodFields';
import { LanguageSwitch } from '../components/Language';
import { Choice, PlanFields, ProfileFields } from '../components/fields';
import { Figure } from '../components/Figure';
import { SunHero } from '../components/Scene';
import { useLayer } from '../lib/back';
import { ANDROID, askNotifications } from '../lib/native';
import { DAYS, toDateKey } from '../lib/program';
import type { Kind } from '../lib/types';
import { useStore } from '../store';

/** Het niveau om mee te beginnen: nieuw betekent ruim een derde minder herhalingen. */
const START = { nieuw: -3, soms: 0, vaak: 2 };

export function Setup() {
  const { state, today, update, startDemo } = useStore();
  const navigate = useNavigate();
  const { key } = useLocation();
  // Na opnieuw laden zijn de antwoorden weg, dus dan begin je weer bij stap 1.
  const [reached, setReached] = useState(1);
  const [asked, openStep, previous] = useLayer<number>('step');
  const step = Math.min(asked ?? 1, reached);
  const next = (to: number) => { setReached(Math.max(reached, to)); openStep(to); };
  const [finishedAt, setFinishedAt] = useState<string>();
  const [profile, setProfile] = useState(state.profile);
  const [plan, setPlan] = useState(state.plan);
  const [food, setFood] = useState(state.food);
  const [lowImpact, setLowImpact] = useState(state.lowImpact);
  const [remind, setRemind] = useState(false);
  const [start, setStart] = useState<keyof typeof START>('soms');
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (step > 1) heading.current?.focus();
  }, [step]);

  // Eerst terug naar het begin en dan pas opslaan: zo kom je met de terugtoets nooit meer in deze vragen.
  useEffect(() => {
    if (finishedAt !== undefined && finishedAt !== key) finish();
  }, [finishedAt, key]);

  if (state.setupDone) return <Navigate to="/" replace />;

  function finish() {
    const startDate = toDateKey(today);
    update({ profile, food, lowImpact, reminder: remind ? '18:00' : null, ladder: startLadder(start === 'nieuw' ? BEGINNER : NORMAL), levels: Object.fromEntries(DAYS.map((d): [Kind, number] => [d.key, START[start]])), plan: { ...plan, startDate, moves: [] }, setupDone: true, measurements: [{ date: startDate, weight: profile.weight }] });
  }

  return (
    <main className="setup">
      <SunHero week={step * 4} totalWeeks={12} top={null} figure={<Figure pose="cheer" box="40 -8 120 142" floor={false} />}>
        <h1>Summer Body</h1>
        <p>{t('Thuis trainen zonder materiaal, met een plan dat bij je past.')}</p>
      </SunHero>
      <div className="page narrow">
        <LanguageSwitch />
        {step === 1 ? (
          <form onSubmit={(e) => { e.preventDefault(); next(2); }}>
            <div className="demo-offer">
              <p>{t('Eerst even rondkijken? Open de app met voorbeeldgegevens uit week 5.')}</p>
              <button type="button" className="btn" onClick={() => { startDemo(); }}>{t('Bekijk het voorbeeld')}</button>
            </div>
            <h2>{t('Over jou')}</h2>
            <p className="muted">{t('Hiermee berekenen we hoeveel je per dag nodig hebt. Alles blijft op dit toestel.')}</p>
            <ProfileFields value={profile} onChange={setProfile} />
            <button className="btn primary wide">{t('Verder naar eten')}</button>
          </form>
        ) : step === 2 ? (
          <form key="eten" onSubmit={(e) => { e.preventDefault(); next(3); }}>
            <h2 ref={heading} tabIndex={-1}>{t('Wat eet je?')}</h2>
            <p className="muted">{t('Niets hiervan is verplicht. Je past het later aan bij Voeding.')}</p>
            <FoodFields value={food} onChange={setFood} />
            <div className="btn-row">
              <button type="button" className="btn" onClick={previous}>{t('Terug')}</button>
              <button className="btn primary">{t('Kies je trainingsdagen')}</button>
            </div>
          </form>
        ) : (
          <form key="schema" onSubmit={(e) => { e.preventDefault(); setFinishedAt(key); navigate(1 - step); }}>
            <h2 ref={heading} tabIndex={-1}>{t('Je schema')}</h2>
            <p className="muted">{t('Laat zeker één rustdag per week. Spieren groeien tussen de trainingen door.')}</p>
            <PlanFields value={plan} onChange={setPlan} />
            <Choice
              legend={t('Hoe vaak doe je nu aan krachttraining?')}
              value={start}
              options={[
                { key: 'nieuw', name: t('Nog niet'), description: t('Je begint met minder herhalingen') },
                { key: 'soms', name: t('Af en toe'), description: t('Je volgt het gewone schema') },
                { key: 'vaak', name: t('Elke week'), description: t('Je begint met meer herhalingen') },
              ]}
              onChange={setStart}
            />
            <label className="check"><input type="checkbox" checked={lowImpact} onChange={(e) => setLowImpact(e.target.checked)} /> {t('Oefeningen zonder springen, beter voor knieën en buren')}</label>
            {ANDROID && <label className="check"><input type="checkbox" checked={remind} onChange={async (e) => setRemind(e.target.checked && (await askNotifications()))} /> {t('Herinner me op trainingsdagen')}</label>}
            <p className="notice">{t('Heb je een blessure of een aandoening? Overleg dan eerst met je huisarts.')}</p>
            <div className="btn-row">
              <button type="button" className="btn" onClick={previous}>{t('Terug')}</button>
              <button className="btn primary">{t('Start mijn programma')}</button>
            </div>
          </form>
        )}
        <p className="legal"><Link to="/privacy">{t('Privacy')}</Link> <Link to="/terms">{t('Voorwaarden')}</Link></p>
      </div>
    </main>
  );
}
