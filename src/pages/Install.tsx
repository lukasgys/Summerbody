import { Figure } from '../components/Figure';
import { SunHero } from '../components/Scene';
import { t } from '../i18n';
import { ANDROID } from '../lib/native';
import { APK, SITE } from '../lib/update';
import { useStore } from '../store';

export const isIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const asApp = () => (navigator as { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone)').matches;

/** De webversie is er voor iPhone. Op een ander toestel begin je dus niet hier, maar in de Android-app. */
export const wrongDevice = () => import.meta.env.MODE === 'production' && !isIphone() && !asApp();
/** In Safari heeft de app een andere opslag dan op het beginscherm. */
export const needsHomeScreen = () => !ANDROID && isIphone() && !asApp();
export const homeScreenHelp = `${SITE}#iphone`;

const hero = <Figure pose="cheer" box="40 -8 120 142" floor={false} />;

export function UpdateScreen() {
  return (
    <main className="setup">
      <SunHero week={12} totalWeeks={12} top={null} figure={hero}>
        <h1>{t('Er is een nieuwe versie')}</h1>
        <p>{t('Update Summer Body om verder te trainen. Je schema, reeks en trofeeën blijven staan.')}</p>
      </SunHero>
      <div className="page narrow">
        <a className="btn primary wide" href={APK}>{t('Nu updaten')}</a>
        <p className="muted">{t('Je browser downloadt de nieuwe versie. Open daarna het bestand en tik op Updaten.')}</p>
      </div>
    </main>
  );
}

export function WrongDevice() {
  const { startDemo } = useStore();
  return (
    <main className="setup">
      <SunHero week={8} totalWeeks={12} top={null} figure={hero}>
        <h1>{t('Deze versie is voor iPhone')}</h1>
        <p>{t('Heb je een Android-telefoon? Download dan de app. Op een iPhone open je deze pagina in Safari.')}</p>
      </SunHero>
      <div className="page narrow btn-stack">
        <a className="btn primary" href={SITE}>{t('Naar de downloadpagina')}</a>
        <button className="btn" onClick={() => startDemo()}>{t('Bekijk het voorbeeld')}</button>
      </div>
    </main>
  );
}
