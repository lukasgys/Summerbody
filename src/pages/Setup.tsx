import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { PlanFields, ProfileFields } from '../components/fields';
import { SunHero } from '../components/SunHero';
import { toDateKey } from '../lib/program';
import { useStore } from '../store';

export function Setup() {
  const { state, today, update, startDemo } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState(state.profile);
  const [plan, setPlan] = useState(state.plan);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (step === 2) heading.current?.focus();
  }, [step]);

  if (state.setupDone) return <Navigate to="/" replace />;

  const finish = () => {
    const startDate = toDateKey(today);
    update({ profile, plan: { ...plan, startDate }, setupDone: true, measurements: [{ date: startDate, weight: profile.weight }] });
    navigate('/');
  };

  return (
    <main className="setup">
      <SunHero week={step === 1 ? 2 : 5} totalWeeks={12} title="Summer Body" text="Thuis trainen zonder materiaal, met een plan dat bij je past." />
      <div className="page narrow">
        {step === 1 ? (
          <form onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
            <div className="demo-offer">
              <p>Eerst even rondkijken? Open de app met voorbeeldgegevens uit week 5.</p>
              <button type="button" className="btn" onClick={() => { startDemo(); navigate('/'); }}>Bekijk het voorbeeld</button>
            </div>
            <h2>Over jou</h2>
            <p className="muted">Hiermee berekenen we hoeveel je per dag nodig hebt. Alles blijft op dit toestel.</p>
            <ProfileFields value={profile} onChange={setProfile} />
            <button className="btn primary wide">Kies je trainingsdagen</button>
          </form>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); finish(); }}>
            <h2 ref={heading} tabIndex={-1}>Je schema</h2>
            <p className="muted">Laat zeker één rustdag per week. Spieren groeien tussen de trainingen door.</p>
            <PlanFields value={plan} onChange={setPlan} />
            <p className="notice">Heb je een blessure of een aandoening? Overleg dan eerst met je huisarts.</p>
            <div className="btn-row">
              <button type="button" className="btn" onClick={() => setStep(1)}>Terug</button>
              <button className="btn primary">Start mijn programma</button>
            </div>
          </form>
        )}
        <p className="legal"><Link to="/privacy">Privacy</Link> <Link to="/terms">Voorwaarden</Link></p>
      </div>
    </main>
  );
}
