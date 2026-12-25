import type { ReactNode } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { MovingFigure } from '../src/components/MovingFigure';
import { setLang } from '../src/i18n';
import { privacy, terms } from '../src/i18n/legal';
import { APK, SITE } from '../src/lib/update';
import { Demo } from './demo';
import { schermen, type Taal, type Tt } from './stappen';

const PORTFOLIO = 'https://lukasgys.github.io/';
export type Blad = 'index' | 'privacy' | 'voorwaarden';
interface Info { tt: Tt; taal: Taal; hier: string; versie: string; datum: string }
type Paar = [string, string];

function Zee() {
  const golf = (y: number, dx: number) => `M${dx - 200} ${y}${'q60 -22 120 0t120 0'.repeat(9)}V200H-400z`;
  return <svg className="zee" viewBox="0 0 1600 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#4c9cbb" d={golf(30, 0)} /><path fill="#1f6f94" d={golf(62, -70)} /><path fill="#123f58" d="M0 104Q800 72 1600 104V130H0z" /></svg>;
}
const Stappen = ({ beeld, teksten }: { beeld: string[]; teksten: Paar[] }) => <ol className="stappen">{teksten.map(([kop, uitleg], i) => <li key={kop}><div dangerouslySetInnerHTML={{ __html: beeld[i] }} /><div><h4>{kop}</h4><p>{uitleg}</p></div></li>)}</ol>;
const Vragen = ({ lijst }: { lijst: Paar[] }) => <>{lijst.map(([v, a]) => <details key={v}><summary>{v}</summary><p>{a}</p></details>)}</>;

function Installeren({ tt, hier, versie, datum }: Info) {
  const beeld = schermen(tt, hier);
  const Klaar = ({ children }: { children: ReactNode }) => <p className="klaar"><img src={`${hier}logo.svg`} width="52" height="52" alt="" />{children}</p>;
  return (
    <section className="wit" id={tt('installeren', 'install')}><div className="binnen">
      <h2>{tt('Zet Summer Body op je telefoon', 'Put Summer Body on your phone')}</h2>
      <div className="keuze" role="tablist" aria-label={tt('Welke telefoon heb je?', 'Which phone do you have?')} hidden><button type="button" role="tab" id="tab-android" aria-controls="android">Android</button><button type="button" role="tab" id="tab-iphone" aria-controls="iphone">iPhone</button></div>
      <div className="paneel" id="android" role="region" aria-label="Android"><h3 className="wie">Android</h3>
        <p>{tt('Voor Android 8 of nieuwer. Je bent in vier stappen klaar.', 'For Android 8 or newer. It takes four steps.')}</p>
        <p><a className="knop" href={APK}>{tt('Download voor Android', 'Download for Android')}</a></p>
        <Stappen beeld={beeld.android} teksten={[
          [tt('Download de app', 'Download the app'), tt('Tik op Download voor Android. Vraagt je browser of je het zeker weet, kies dan Toch downloaden.', 'Tap Download for Android. If your browser asks whether you’re sure, choose Download anyway.')],
          [tt('Open het bestand', 'Open the file'), tt('Tik op Openen. Is de melding al weg, open dan summer-body.apk bij je downloads.', 'Tap Open. If the message is gone, open summer-body.apk in your downloads.')],
          [tt('Geef toestemming', 'Give permission'), tt('De eerste keer opent Android de instellingen. Zet de schakelaar aan en ga terug.', 'The first time, Android opens the settings. Turn on the switch and go back.')],
          [tt('Installeer', 'Install'), tt('Tik op Installeren. Wil Google Play Protect de app eerst scannen, laat dat gerust doen.', 'Tap Install. If Google Play Protect wants to scan the app first, let it.')]]} />
        <Klaar>{tt('Klaar. Open Summer Body bij je apps.', 'Done. Open Summer Body from your apps.')}</Klaar>
        <Vragen lijst={[
          [tt('Waarom vraagt Android of ik het zeker weet?', 'Why does Android ask if I’m sure?'), tt('Summer Body staat nog niet in de Play Store. Android vraagt dat bij elke app die je ergens anders haalt. Download Summer Body alleen via deze pagina.', 'Summer Body isn’t in the Play Store yet. Android asks this for every app you get somewhere else. Only download Summer Body from this page.')],
          [tt('Kan ik de toestemming daarna weer uitzetten?', 'Can I turn the permission off afterwards?'), tt('Ja, en dat is ook veiliger. Zet de schakelaar van stap 3 gewoon weer uit. Summer Body blijft werken.', 'Yes, and that’s safer too. Just turn the switch from step 3 off again. Summer Body keeps working.')],
          [tt('Hoe krijg ik een nieuwe versie?', 'How do I get a new version?'), tt('Is er een nieuwe versie, dan zegt Summer Body het als je de app opent. Tik op Nu updaten en installeer ze over de oude. Je gegevens blijven staan. Heb je versie 5.2 of ouder, download de app dan nog één keer via deze pagina.', 'When there’s a new version, Summer Body tells you when you open the app. Tap Update now and install it over the old one. Your data stays. If you have version 5.2 or older, download the app from this page one more time.')]]} />
        <p className="stof">{tt(`Versie ${versie} van ${datum}. Summer Body is nog een testversie, dus er kunnen fouten in zitten.`, `Version ${versie} from ${datum}. Summer Body is still a test version, so there may be bugs.`)}</p>
      </div>
      <div className="paneel" id="iphone" role="region" aria-label="iPhone"><h3 className="wie">iPhone</h3>
        <p>{tt('Op iPhone werkt Summer Body via Safari. Je hebt de App Store niet nodig.', 'On iPhone, Summer Body runs through Safari. You don’t need the App Store.')}</p>
        <p><a className="knop" href={`${hier}app/`}>Open Summer Body</a></p>
        <Stappen beeld={beeld.iphone} teksten={[
          [tt('Open de link in Safari', 'Open the link in Safari'), tt('Tik op Open Summer Body, of typ lukasgys.github.io/\u200bsummer_body/\u200bapp in Safari.', 'Tap Open Summer Body, or type lukasgys.github.io/\u200bsummer_body/\u200bapp in Safari.')],
          [tt('Tik op Deel', 'Tap Share'), tt('Deel zit achter de drie puntjes. Op een oudere iPhone staat het teken onderaan in het midden.', 'Share is behind the three dots. On an older iPhone, the icon is at the bottom in the middle.')],
          [tt('Kies Zet op beginscherm', 'Choose Add to Home Screen'), tt('Scrol wat naar beneden. Zie je het niet, tik dan eerst op Meer.', 'Scroll down a little. If you don’t see it, tap More first.')],
          [tt('Tik op Voeg toe', 'Tap Add'), tt('Laat Open als webapp aan staan als je dat ziet.', 'Leave Open as Web App on if you see it.')]]} />
        <Klaar>{tt('Klaar. Open Summer Body voortaan vanaf je beginscherm.', 'Done. From now on, open Summer Body from your Home Screen.')}</Klaar>
        <Vragen lijst={[
          [tt('Kan ik ook gewoon in Safari trainen?', 'Can I just train in Safari?'), tt('Dat kan, maar wat je daar invult, verhuist niet mee naar de app op je beginscherm. Zet ze er dus eerst op.', 'You can, but what you fill in there doesn’t move to the app on your Home Screen. So add it first.')],
          [tt('Wat als ik Summer Body van mijn beginscherm haal?', 'What if I remove Summer Body from my Home Screen?'), tt('Dan zijn je schema en voortgang weg. Maak eerst een back-up bij Instellingen in de app.', 'Then your plan and progress are gone. Make a backup first under Settings in the app.')],
          [tt('Hoe krijg ik een nieuwe versie?', 'How do I get a new version?'), tt('Dat gaat vanzelf. Je hoeft niets te doen.', 'That happens by itself. You don’t have to do anything.')]]} />
        <p className="stof">{tt('Herinneringen op trainingsdagen werken alleen op Android.', 'Reminders on training days only work on Android.')}</p>
      </div>
      <p className="stof">{tt('De schermen zijn getekende voorbeelden. Op jouw telefoon kan het er iets anders uitzien.', 'The screens are drawn examples. It may look a little different on your phone.')}</p>
    </div></section>
  );
}

function Start(info: Info) {
  const { tt, taal, hier } = info;
  const Scherm = ({ n, alt }: { n: number; alt: string }) => <img className="scherm" src={`${hier}scherm-${n}-${taal}.webp`} width="585" height="1266" loading="lazy" alt={alt} />;
  return (
    <main>
      <section className="lucht"><div className="binnen">
        <div className="intro"><h1>{tt('Thuis trainen zonder materiaal', 'Train at home without equipment')}</h1>
          <p className="groot">{tt('Je zegt hoeveel tijd je hebt en Summer Body kiest je oefeningen. Een figuur doet elke beweging voor en telt met je mee.', 'Say how much time you have and Summer Body picks your exercises. A figure shows every movement and counts along with you.')}</p>
          <p className="knoppen"><a className="knop" href="#android">{tt('Installeer op Android', 'Install on Android')}</a> <a className="knop licht" href="#iphone">{tt('Zet op je iPhone', 'Put on your iPhone')}</a></p>
          <p>{tt('Gratis, zonder reclame en zonder account.', 'Free, with no ads and no account.')}</p></div>
        <div className="held"><i className="zon" /><div id="held">@@HELD@@</div></div>
      </div><Zee /></section>
      <section className="grond"><div className="binnen"><h2>{tt('Stel je training samen', 'Put your workout together')}</h2><div id="demo">@@DEMO@@</div></div></section>
      <section className="wit"><div className="binnen drie">
        <div><Scherm n={2} alt={tt('Het trainingsscherm met één oefening groot in beeld', 'The training screen with one exercise large on screen')} /><h2>{tt('Train mee', 'Train along')}</h2><p>{tt('Je ziet één oefening tegelijk. De app klokt je rust en onthoudt wat je de vorige keer haalde.', 'You see one exercise at a time. The app times your rest and remembers what you did last time.')}</p></div>
        <div><Scherm n={1} alt={tt('Het beginscherm met de training van vandaag en de dagen van deze week', 'The home screen with today’s workout and the days of this week')} /><h2>{tt('Op jouw dagen', 'On your days')}</h2><p>{tt('Je kiest zelf wanneer je traint. Lukt het een dag niet, dan verplaats je de training of doe je er vijf minuten.', 'You choose when you train. If a day doesn’t work out, move the workout or do just five minutes.')}</p></div>
        <div><Scherm n={3} alt={tt('Het scherm Voortgang met BMI, trofeeën, levels en de getrainde spieren', 'The Progress screen with BMI, trophies, levels and the trained muscles')} /><h2>{tt('Word sterker', 'Get stronger')}</h2><p>{tt('Je records, je levels en de spieren die je deze week trainde. Wordt het te makkelijk, dan krijg je een zwaardere oefening.', 'Your records, your levels and the muscles you trained this week. When it gets too easy, you get a harder exercise.')}</p></div>
      </div><p className="binnen bij">{tt('Wil je ook een weekmenu? Dat zet je zelf aan bij Instellingen. Standaard staat het uit.', 'Want a weekly menu too? You can turn it on in Settings. It’s off by default.')}</p></section>
      <Installeren {...info} />
      <section className="tint"><div className="binnen twee">
        <div><h2>{tt('Jouw gegevens', 'Your data')}</h2><p>{tt('Alles wat je invult, blijft op je telefoon. Er is geen account en ik kan niets zien. Maak zelf af en toe een back-up in de app.', 'Everything you fill in stays on your phone. There’s no account and I can’t see anything. Make a backup in the app now and then.')} <a href="privacy.html">{tt('Lees de privacypagina', 'Read the privacy page')}</a>.</p></div>
        <div><h2>{tt('Wie maakt Summer Body?', 'Who makes Summer Body?')}</h2><p>{tt('Ik ben Lukas Gys, student Digital Experience Design aan Thomas More in Mechelen. Heb je een vraag of loopt er iets mis, dan bereik je me via ', 'I’m Lukas Gys, a Digital Experience Design student at Thomas More in Mechelen, Belgium. If you have a question or something isn’t working, reach me through ')}<a href={PORTFOLIO}>{tt('mijn portfolio', 'my portfolio')}</a>. {tt('Daar staat ook mijn ander werk.', 'You’ll find my other work there too.')}</p></div>
      </div></section>
    </main>
  );
}

function Tekst({ blad, taal, tt }: { blad: 'privacy' | 'voorwaarden'; taal: Taal; tt: Tt }) {
  const { title, blocks } = (blad === 'privacy' ? privacy : terms)[taal];
  return <main><div className="binnen smal"><h1>{title}</h1>{blocks.map((b, i) => {
    if ('h' in b) return <h2 key={i}>{b.h}</h2>;
    if ('ul' in b) return <ul key={i}>{b.ul.map((x) => <li key={x}>{x}</li>)}</ul>;
    return b.p.includes('{mail}') ? <p key={i}>{tt('Je bereikt me via ', 'Reach me through ')}<a href={PORTFOLIO}>{tt('mijn portfolio', 'my portfolio')}</a>.</p> : <p key={i}>{b.p}</p>;
  })}</div></main>;
}

export function maak(taal: Taal, blad: Blad, versie: string, datum: string): string {
  const tt: Tt = (nl, en) => (taal === 'nl' ? nl : en), hier = tt('', '../'), bestand = blad === 'index' ? '' : `${blad}.html`;
  setLang(taal);
  Object.assign(globalThis, { matchMedia: () => ({ matches: false }) });
  const titel = blad === 'index' ? tt('Summer Body, thuis trainen zonder materiaal', 'Summer Body, train at home without equipment') : blad === 'privacy' ? privacy[taal].title : tt('Voorwaarden van Summer Body', 'Summer Body terms');
  const uitleg = tt('Je zegt hoeveel tijd je hebt en Summer Body kiest je oefeningen. Voor Android en iPhone.', 'Say how much time you have and Summer Body picks your exercises. For Android and iPhone.');
  const wissel = tt(`en/${bestand}`, `../${bestand}`), ander = tt('en', 'nl');
  const og = { type: 'website', site_name: 'Summer Body', title: titel, description: uitleg, url: SITE + tt('', 'en/') + bestand, locale: tt('nl_BE', 'en_GB'), image: `${SITE}deel-${taal}.jpg`, 'image:width': '1200', 'image:height': '630', 'image:alt': titel };
  const html = renderToStaticMarkup(
    <html lang={taal}><head><meta charSet="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>{titel}</title><meta name="description" content={uitleg} /><meta name="theme-color" content="#9fd3e8" />
      {Object.entries(og).map(([k, v]) => <meta key={k} property={`og:${k}`} content={v} />)}
      <meta name="twitter:card" content="summary_large_image" /><link rel="icon" href={`${hier}logo.svg`} type="image/svg+xml" /><link rel="alternate" hrefLang={ander} href={wissel} /><link rel="stylesheet" href={`${hier}stijl.css`} />
      {blad === 'index' && <script type="module" src={`${hier}pagina.js`} />}
    </head><body className={blad}>
      <header><div className="binnen"><a className="merk" href="./"><img src={`${hier}logo.svg`} width="40" height="40" alt="" />Summer Body</a><a href={wissel} lang={ander} hrefLang={ander}>{tt('English', 'Nederlands')}</a></div></header>
      {blad === 'index' ? <Start {...{ tt, taal, hier, versie, datum }} /> : <Tekst {...{ blad, taal, tt }} />}
      <footer><div className="binnen"><a href="./">{tt('Start', 'Home')}</a><a href="privacy.html">Privacy</a><a href="voorwaarden.html">{tt('Voorwaarden', 'Terms')}</a><a href="https://github.com/lukasgys/Summerbody">{tt('De code op GitHub', 'The code on GitHub')}</a></div></footer>
    </body></html>);
  return '<!DOCTYPE html>\n' + html.replace('@@HELD@@', () => renderToString(<MovingFigure name="Push-Ups" />)).replace('@@DEMO@@', () => renderToString(<Demo />)) + '\n';
}
