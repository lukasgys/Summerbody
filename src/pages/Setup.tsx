import { BEGINNER, NORMAL } from '../data/ladder';
import { startLadder } from '../lib/climb';
import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { LanguageSwitch } from '../components/Language';
import { AboutFields, Choice, PlanFields } from '../components/fields';
import { Figure } from '../components/Figure';
import { SunHero } from '../components/Scene';
import { useLayer } from '../lib/back';
import { ANDROID, askNotifications } from '../lib/native';
import { DAYS, toDateKey } from '../lib/program';
import type { Kind } from '../lib/types';
import { useStore } from '../store';
import { homeScreenHelp, needsHomeScreen, WrongDevice, wrongDevice } from './Install';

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
  const [finishedAt, setFinishedAt] = useState<string>();
  const [profile, setProfile] = useState(state.profile);
  const [about, setAbout] = useState(false);
  const [plan, setPlan] = useState(state.plan);
  const [lowImpact, setLowImpact] = useState(state.lowImpact);
  const [remind, setRemind] = useState(false);
  const [start, setStart] = useState<keyof typeof START>('soms');
  const heading = useRef<HTMLHeadingElement>(null);
  const next = (filled: boolean) => { setAbout(filled); setReached(2); openStep(2); };

  useEffect(() => {
    if (step > 1) heading.current?.focus();
  }, [step]);

  // Eerst terug naar het begin en dan pas opslaan: zo kom je met de terugtoets nooit meer in deze vragen.
  useEffect(() => {
    if (finishedAt !== undefined && finishedAt !== key) finish();
  }, [finishedAt, key]);

  if (state.setupDone) return <Navigate to="/" replace />;
  if (wrongDevice()) return <WrongDevice />;

  function finish() {
    const startDate = toDateKey(today);
    update({ ...(about && { profile, about, measurements: [{ date: startDate, weight: profile.weight }] }), lowImpact, reminder: remind ? '18:00' : null, ladder: startLadder(start === 'nieuw' ? BEGINNER : NORMAL), levels: Object.fromEntries(DAYS.map((d): [Kind, number] => [d.key, START[start]])), plan: { ...plan, startDate, moves: [] }, setupDone: true });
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
        <form onSubmit={(e) => { e.preventDefault(); next(true); }}>
          {needsHomeScreen() && (
            <div className="demo-offer">
              <p><strong>{t('Zet Summer Body eerst op je beginscherm.')}</strong> {t('Wat je hier in Safari invult, verhuist niet mee naar de app.')}</p>
              <a className="btn" href={homeScreenHelp}>{t('Zo doe je dat')}</a>
            </div>
          )}
          <div className="demo-offer">
            <p>{t('Eerst even rondkijken? Open de app met voorbeeldgegevens uit week 5.')}</p>
            <button type="button" className="btn" onClick={() => { startDemo(); }}>{t('Bekijk het voorbeeld')}</button>
          </div>
          <h2>{t('Over jou')}</h2>
          <p className="muted">{t('Bij Voortgang zie je dan je gewicht, BMI en doel. Alles blijft op dit toestel.')}</p>
          <AboutFields value={profile} onChange={setProfile} />
          <div className="btn-row">
            <button type="button" className="btn" onClick={() => next(false)}>{t('Sla over')}</button>
            <button className="btn primary">{t('Kies je trainingsdagen')}</button>
          </div>
        </form>
        ) : (
        <form key="schema" onSubmit={(e) => { e.preventDefault(); setFinishedAt(key); navigate(-1); }}>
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
