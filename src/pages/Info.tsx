import { Link } from 'react-router';

export function NotFound() {
  return (
    <div className="page narrow">
      <h1>Deze pagina bestaat niet</h1>
      <p>De link klopt niet of de pagina is verplaatst.</p>
      <Link className="btn primary" to="/">Naar vandaag</Link>
    </div>
  );
}

const CONTACT = 'lukas.gys@hotmail.com';

export function Privacy() {
  return (
    <article className="page narrow prose">
      <Link className="back" to="/settings">Terug naar instellingen</Link>
      <h1>Privacy van Summer Body</h1>
      <p>Dit geldt voor de website en de Android-app Summer Body, gemaakt door Lukas Gys. Laatst aangepast op 22 december 2026.</p>
      <p>Summer Body heeft geen account en geen eigen server. Wat je invult, blijft op je toestel. Wij kunnen het niet zien.</p>
      <h2>Wat de app op je toestel bewaart</h2>
      <ul>
        <li>Je profiel: gewicht, lengte, leeftijd, geslacht, doel en activiteit</li>
        <li>Je allergieën, intoleranties en eetvoorkeuren</li>
        <li>Je schema en de trainingen die je hebt gedaan</li>
        <li>Je metingen, glazen water en afgevinkte maaltijden</li>
        <li>Je instellingen, zoals de weergave en het uur van je herinnering</li>
        <li>Of je het eigen voedingsschema hebt gekocht</li>
      </ul>
      <p>De app gebruikt dit alleen om je menu, porties en trainingen te berekenen. Dat gebeurt op je toestel.</p>
      <h2>Wat de app niet doet</h2>
      <p>Er zijn geen trackingcookies, geen statistieken en geen reclame. We verkopen of delen je gegevens niet.</p>
      <h2>Wat anderen wel verwerken</h2>
      <ul>
        <li>Koop je iets in de Android-app, dan regelt Google Play de betaling. Je betaalgegevens komen nooit bij ons.</li>
        <li>De website staat bij GitHub Pages. GitHub kan je IP-adres bewaren om de dienst te beveiligen.</li>
        <li>Deel je zelf je voortgang of een back-up, dan ontvangt de app of persoon die je kiest die gegevens.</li>
      </ul>
      <h2>Je gegevens meenemen of wissen</h2>
      <p>Bij de instellingen maak je een back-up of wis je alles. Verwijder je de app, of wis je de gegevens van je browser, dan is alles weg. We bewaren zelf niets, dus er blijft niets achter.</p>
      <h2>Vragen</h2>
      <p>Mail naar <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
    </article>
  );
}

export function Terms() {
  return (
    <article className="page narrow prose">
      <Link className="back" to="/settings">Terug naar instellingen</Link>
      <h1>Voorwaarden</h1>
      <p>Summer Body is een studentenproject met trainingsschema's en maaltijdideeën. Je gebruikt de app op eigen verantwoordelijkheid.</p>
      <h2>Geen medisch advies</h2>
      <p>De schema's en calorieën zijn algemene richtlijnen. Overleg met je huisarts voor je begint als je een blessure of aandoening hebt, zwanger bent of medicatie neemt.</p>
      <h2>Allergieën</h2>
      <p>De app laat ingrediënten weg op basis van wat jij aanvinkt en van de wettelijke lijst met allergenen. Ze kent niet elk merk en geen sporen. Lees altijd het etiket. Ben je ernstig allergisch, vertrouw dan nooit alleen op deze app.</p>
      <p>Calorieën en voedingswaarden zijn afgeronde richtwaarden.</p>
      <h2>Aankoop</h2>
      <p>Het eigen voedingsschema is één keer betalen in de Android-app, via Google Play. Het is geen abonnement. Een terugbetaling vraag je aan via Google Play.</p>
      <h2>Train veilig</h2>
      <ul>
        <li>Stop bij pijn, duizeligheid of kortademigheid</li>
        <li>Kies minder herhalingen als je techniek verslapt</li>
        <li>Controleer of een tafel, stoel of deurpost je gewicht kan dragen</li>
      </ul>
      <h2>Je gegevens</h2>
      <p>De app bewaart alles op je toestel. Maak zelf een back-up als je je voortgang niet kwijt wilt.</p>
    </article>
  );
}
