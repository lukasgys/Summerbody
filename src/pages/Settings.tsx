import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Choice, PlanFields, ProfileFields } from '../components/fields';
import { currentWeek, dayName } from '../lib/program';
import { parseState } from '../lib/storage';
import type { Theme } from '../lib/types';
import { useStore } from '../store';

export function Settings() {
  const { state, today, todayKey, update, reset } = useStore();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(state.profile);
  const [plan, setPlan] = useState(state.plan);
  const [message, setMessage] = useState('');
  const confirmDialog = useRef<HTMLDialogElement>(null);
  const changed = JSON.stringify([profile, plan]) !== JSON.stringify([state.profile, state.plan]);

  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: `summer-body-${todayKey}.json` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('Back-up gedownload.');
  };

  const importData = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    let restored;
    try {
      restored = parseState(JSON.parse(await file.text()));
    } catch {
      restored = undefined;
    }
    if (!restored) return setMessage('Dit bestand is geen back-up van Summer Body. Er is niets veranderd.');
    update(restored);
    setProfile(restored.profile);
    setPlan(restored.plan);
    setMessage('Back-up teruggezet.');
  };

  const share = async () => {
    const text = `Week ${currentWeek(state.plan, today)} van ${state.plan.totalWeeks} met Summer Body: ${state.completions.length} trainingen gedaan.`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setMessage('Tekst gekopieerd. Plak hem waar je wilt.');
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setMessage('Delen lukt niet in deze browser.');
    }
  };

  return (
    <div className="page narrow">
      <h1>Instellingen</h1>
      <Choice<Theme>
        legend="Weergave" columns value={state.theme}
        options={[{ key: 'light', name: 'Licht' }, { key: 'dark', name: 'Donker' }]}
        onChange={(theme) => update({ theme })}
      />
      <details>
        <summary><strong>Profiel</strong><span>{Math.round(state.profile.weight)} kg, {state.profile.height} cm, {state.profile.age} jaar</span></summary>
        <ProfileFields value={profile} onChange={setProfile} />
      </details>
      <details>
        <summary><strong>Schema</strong><span>{state.plan.trainingDays.map((d) => dayName(d).slice(0, 2).toLowerCase()).join(', ')}, {state.plan.totalWeeks} weken</span></summary>
        <PlanFields value={plan} onChange={setPlan} />
      </details>
      {changed && (
        <div className="save-bar">
          <button className="btn" onClick={() => { setProfile(state.profile); setPlan(state.plan); }}>Annuleer</button>
          <button className="btn primary" onClick={() => { update({ profile, plan }); setMessage('Wijzigingen bewaard.'); }}>Bewaar wijzigingen</button>
        </div>
      )}

      <h2>Je gegevens</h2>
      <p className="muted">Alles staat alleen op dit toestel. Maak een back-up als je van toestel wisselt.</p>
      <div className="btn-stack">
        <button className="btn" onClick={exportData}>Download een back-up</button>
        <label className="btn">Zet een back-up terug<input className="sr-only" type="file" accept="application/json,.json" onChange={(e) => importData(e.target)} /></label>
        <button className="btn" onClick={share}>Deel je voortgang</button>
        <button className="btn danger" onClick={() => confirmDialog.current?.showModal()}>Wis alles</button>
      </div>
      <p role="status" className="status">{message}</p>
      <p className="legal"><Link to="/privacy">Privacy</Link> <Link to="/terms">Voorwaarden</Link></p>

      <dialog ref={confirmDialog} aria-labelledby="wis">
        <h2 id="wis">Alles wissen?</h2>
        <p>Je schema, trainingen en metingen verdwijnen van dit toestel. Dit kun je niet ongedaan maken.</p>
        <form method="dialog" className="btn-row">
          <button className="btn">Behoud mijn gegevens</button>
          <button className="btn danger" onClick={() => { reset(); navigate('/setup'); }}>Wis alles</button>
        </form>
      </dialog>
    </div>
  );
}
