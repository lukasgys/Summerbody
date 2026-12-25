import { PageHead } from '../components/Scene';
import { ChevronRight } from 'lucide-react';
import { midSentence, t } from '../i18n';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AboutFields, Choice, PlanFields, ProfileFields } from '../components/fields';
import { LanguageChoice } from '../components/Language';
import { play, setSound, unlockAudio } from '../lib/sound';
import { ANDROID, askNotifications, isCancel, saveFile, shareText } from '../lib/native';
import { useDialog, useLayer } from '../lib/back';
import { currentWeek, DAYS } from '../lib/program';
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
  const [confirm, openConfirm, closeConfirm] = useLayer<boolean>('confirm');
  const changed = JSON.stringify([profile, plan]) !== JSON.stringify([state.profile, state.plan]);

  const exportData = async () => {
    try {
      await saveFile(`summer-body-${todayKey}.json`, JSON.stringify(state, null, 2));
      setMessage(ANDROID ? t('Back-up gemaakt.') : t('Back-up gedownload.'));
    } catch (error) {
      if (!isCancel(error)) setMessage(t('De back-up is niet gelukt. Probeer het opnieuw.'));
    }
  };

  const setReminder = async (reminder: string | null) => {
    if (reminder && !(await askNotifications())) return setMessage(t('Sta meldingen toe in de instellingen van je telefoon om een herinnering te krijgen.'));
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
    if (!restored) return setMessage(t('Dit bestand is geen back-up van Summer Body. Er is niets veranderd.'));
    update({ ...restored, lang: state.lang });
    setProfile(restored.profile);
    setPlan(restored.plan);
    setMessage(t('Back-up teruggezet.'));
  };

  const share = async () => {
    const text = t('Week {week} van {total} met Summer Body: {n} trainingen gedaan.', { week: currentWeek(state.plan, today), total: state.plan.totalWeeks, n: state.completions.length });
    try {
      if ((await shareText(text)) === 'copied') setMessage(t('Tekst gekopieerd. Plak hem waar je wilt.'));
    } catch (error) {
      if (!isCancel(error)) setMessage(t('Delen lukt niet op dit toestel.'));
    }
  };

  return (
    <>
    <PageHead title={t('Instellingen')} />
    <div className="page narrow">
      <Choice<Theme>
        legend={t('Weergave')} columns value={state.theme}
        options={[{ key: 'light', name: t('Licht') }, { key: 'dark', name: t('Donker') }]}
        onChange={(theme) => update({ theme })}
      />
      <LanguageChoice />
      <details>
        <summary><strong>{t('Profiel')}</strong><span>{state.about ? t('{kg} kg, {cm} cm, {age} jaar', { kg: Math.round(state.profile.weight), cm: state.profile.height, age: state.profile.age }) : t('Nog niet ingevuld')}</span></summary>
        {state.nutrition ? <ProfileFields value={profile} onChange={setProfile} /> : <AboutFields value={profile} onChange={setProfile} />}
      </details>
      <details>
        <summary><strong>{t('Schema')}</strong><span>{t('{days}, {n} weken', { days: DAYS.filter((d) => state.plan.trainingDays.includes(d.key)).map((d) => midSentence(d.short)).join(', '), n: state.plan.totalWeeks })}, {state.plan.minutes ? t('{n} min per training', { n: state.plan.minutes }) : midSentence(t('Volledig schema'))}</span></summary>
        <PlanFields value={plan} onChange={setPlan} />
      </details>
      <label className="check"><input type="checkbox" checked={state.lowImpact} onChange={(e) => update({ lowImpact: e.target.checked })} /> {t('Oefeningen zonder springen')}</label>
      <label className="check"><input type="checkbox" checked={state.sound} onChange={(e) => { const sound = e.target.checked; update({ sound }); setSound(sound); unlockAudio(); play('set'); }} /> {t('Geluid en trillen tijdens het trainen')}</label>
      {ANDROID && (
        <div className="reminder">
          <label className="check"><input type="checkbox" checked={state.reminder !== null} onChange={(e) => setReminder(e.target.checked ? '18:00' : null)} /> {t('Herinner me op trainingsdagen')}</label>
          {state.reminder && <input type="time" aria-label={t('Uur van de herinnering')} value={state.reminder} onChange={(e) => e.target.value && update({ reminder: e.target.value })} />}
          {state.reminder && <label className="check"><input type="checkbox" checked={state.evening} onChange={(e) => update({ evening: e.target.checked })} /> {t('Ook ’s avonds, als ik nog niet getraind heb')}</label>}
        </div>
      )}
      <h2>{t('Voeding')}</h2>
      <label className="check"><input type="checkbox" checked={state.nutrition} onChange={() => (state.nutrition ? update({ nutrition: false }) : navigate('/voeding-aan'))} /> {t('Weekmenu met porties en boodschappenlijst')}</label>
      {state.nutrition && (
        <>
          <Link className="row-link" to="/eetvoorkeuren">
            <span><strong>{t('Allergieën en voorkeuren')}</strong><small>{summary(state.food)}</small></span><ChevronRight aria-hidden="true" />
          </Link>
          <label className="check"><input type="checkbox" checked={state.shopping.on === true} onChange={(e) => update({ shopping: { ...state.shopping, on: e.target.checked } })} /> {t('Boodschappenlijst bij Voeding')}</label>
        </>
      )}
      {changed && (
        <div className="save-bar">
          <button className="btn" onClick={() => { setProfile(state.profile); setPlan(state.plan); }}>{t('Annuleer')}</button>
          <button className="btn primary" onClick={() => { update({ profile, plan, about: state.about || JSON.stringify(profile) !== JSON.stringify(state.profile) }); setMessage(t('Wijzigingen bewaard.')); }}>{t('Bewaar wijzigingen')}</button>
        </div>
      )}

      <h2>{t('Je gegevens')}</h2>
      <p className="muted">{t('Alles staat alleen op dit toestel. Maak een back-up als je van toestel wisselt.')}</p>
      <div className="btn-stack">
        <button className="btn" onClick={exportData}>{ANDROID ? t('Maak een back-up') : t('Download een back-up')}</button>
        <label className="btn">{t('Zet een back-up terug')}<input className="sr-only" type="file" accept="application/json,.json" onChange={(e) => importData(e.target)} /></label>
        <button className="btn" onClick={share}>{t('Deel je voortgang')}</button>
        <button className="btn danger" onClick={() => openConfirm(true)}>{t('Wis alles')}</button>
      </div>
      <p role="status" className="status">{message}</p>
      <p className="legal"><Link to="/privacy">{t('Privacy')}</Link> <Link to="/terms">{t('Voorwaarden')}</Link></p>

      {confirm && <WipeDialog onClose={closeConfirm} onWipe={reset} />}
    </div>
    </>
  );
}

/** Na het wissen brengt Layout je vanzelf naar het startscherm. */
function WipeDialog({ onClose, onWipe }: { onClose: () => void; onWipe: () => void }) {
  const { ref, close } = useDialog(onClose);
  return (
    <dialog ref={ref} aria-labelledby="wis" onCancel={(e) => { e.preventDefault(); close(); }} onClose={close}>
      <h2 id="wis">{t('Alles wissen?')}</h2>
      <p>{t('Je schema, trainingen en metingen verdwijnen van dit toestel. Dit kun je niet ongedaan maken.')}</p>
      <div className="btn-row">
        <button className="btn" onClick={close}>{t('Behoud mijn gegevens')}</button>
        <button className="btn danger" onClick={onWipe}>{t('Wis alles')}</button>
      </div>
    </dialog>
  );
}
