import { useState } from 'react';
import { useNavigate } from 'react-router';
import { FoodFields } from '../components/FoodFields';
import { ProfileFields } from '../components/fields';
import { PageHead } from '../components/Scene';
import { t } from '../i18n';
import { useLeave } from '../lib/back';
import { useStore } from '../store';

/** Voeding staat uit tot iemand ze zelf aanzet. Eerst vragen we wat iemand niet mag eten, dan pas is er een menu. */
export function StartFood() {
  const { state, update } = useStore();
  const navigate = useNavigate();
  const leave = useLeave();
  const [profile, setProfile] = useState(state.profile);
  const [food, setFood] = useState(state.food);
  return (
    <>
      <PageHead title={t('Voeding')} />
      <form className="page narrow" onSubmit={(e) => { e.preventDefault(); update({ nutrition: true, about: true, profile, food }); navigate('/nutrition', { replace: true }); }}>
        <p className="lead">{t('Je krijgt een weekmenu met porties op jouw maat. Je kunt voeding altijd weer uitzetten bij Instellingen.')}</p>
        <h2>{t('Over jou')}</h2>
        <p className="muted">{t('Hiermee berekenen we hoeveel je per dag nodig hebt. Alles blijft op dit toestel.')}</p>
        <ProfileFields value={profile} onChange={setProfile} />
        <h2>{t('Wat eet je?')}</h2>
        <FoodFields value={food} onChange={setFood} />
        <div className="btn-row">
          <button type="button" className="btn" onClick={() => leave('/settings')}>{t('Annuleer')}</button>
          <button className="btn primary">{t('Zet voeding aan')}</button>
        </div>
      </form>
    </>
  );
}
