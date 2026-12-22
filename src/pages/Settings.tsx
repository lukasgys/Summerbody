import { ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Choice, PlanFields, ProfileFields } from '../components/fields';
import { ANDROID, askNotifications, isCancel, saveFile, shareText } from '../lib/native';
import { currentWeek, dayName } from '../lib/program';
import { parseState } from '../lib/storage';
import type { Theme } from '../lib/types';
import { useStore } from '../store';
import { summary } from './Nutrition';

export function Settings() {
  const { state, today, todayKey, update, reset } = useStore();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(state.profile);
  const [plan, setPlan] = useState(state.plan);
  const [message, setMessage] = useState('');
  const confirmDialog = useRef<HTMLDialogElement>(null);
  const changed = JSON.stringify([profile, plan]) !== JSON.stringify([state.profile, state.plan]);

  const exportData = async () => {
    try {
      await saveFile(`summer-body-${todayKey}.json`, JSON.stringify(state, null, 2));
      setMessage(ANDROID ? 'Back-up gemaakt.' : 'Back-up gedownload.');
    } catch (error) {
      if (!isCancel(error)) setMessage('De back-up is niet gelukt. Probeer het opnieuw.');
    }
  };

  const setReminder = async (reminder: string | null) => {
    if (reminder && !(await askNotifications())) return setMessage('Sta meldingen toe in de instellingen van je telefoon om een herinnering te krijgen.');
    update({ reminder });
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
      if ((await shareText(text)) === 'copied') setMessage('Tekst gekopieerd. Plak hem waar je wilt.');
    } catch (error) {
      if (!isCancel(error)) setMessage('Delen lukt niet op dit toestel.');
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
      <Link className="row-link" to="/eetvoorkeuren">
        <span><strong>Allergieën en voorkeuren</strong><small>{summary(state.food)}</small></span><ChevronRight aria-hidden="true" />
      </Link>
      <label className="check"><input type="checkbox" checked={state.lowImpact} onChange={(e) => update({ lowImpact: e.target.checked })} /> Oefeningen zonder springen</label>
      {ANDROID && (
        <div className="reminder">
          <label className="check"><input type="checkbox" checked={state.reminder !== null} onChange={(e) => setReminder(e.target.checked ? '18:00' : null)} /> Herinner me op trainingsdagen</label>
          {state.reminder && <input type="time" aria-label="Uur van de herinnering" value={state.reminder} onChange={(e) => e.target.value && update({ reminder: e.target.value })} />}
        </div>
      )}
      {changed && (
        <div className="save-bar">
          <button className="btn" onClick={() => { setProfile(state.profile); setPlan(state.plan); }}>Annuleer</button>
          <button className="btn primary" onClick={() => { update({ profile, plan }); setMessage('Wijzigingen bewaard.'); }}>Bewaar wijzigingen</button>
        </div>
      )}

      <h2>Je gegevens</h2>
      <p className="muted">Alles staat alleen op dit toestel. Maak een back-up als je van toestel wisselt.</p>
      <div className="btn-stack">
        <button className="btn" onClick={exportData}>{ANDROID ? 'Maak een back-up' : 'Download een back-up'}</button>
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
