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

export function Privacy() {
  return (
    <article className="page narrow prose">
      <Link className="back" to="/settings">Terug naar instellingen</Link>
      <h1>Privacy</h1>
      <p>Summer Body heeft geen account en geen server. Wat je invult, blijft in de browser van dit toestel.</p>
      <h2>Wat de app bewaart</h2>
      <ul>
        <li>Je profiel: gewicht, lengte, leeftijd, geslacht, doel en activiteit</li>
        <li>Je schema en de trainingen die je hebt gedaan</li>
        <li>Je metingen, glazen water en afgevinkte maaltijden</li>
        <li>Of je de lichte of donkere weergave gebruikt</li>
      </ul>
      <h2>Wat de app niet doet</h2>
      <p>Er zijn geen trackingcookies, geen statistieken en geen reclame. Je gegevens worden met niemand gedeeld.</p>
      <h2>Je gegevens meenemen of wissen</h2>
      <p>Bij de instellingen download je een back-up of wis je alles. Wis je de gegevens van je browser, dan is ook je voortgang weg.</p>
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
      <h2>Train veilig</h2>
      <ul>
        <li>Stop bij pijn, duizeligheid of kortademigheid</li>
        <li>Kies minder herhalingen als je techniek verslapt</li>
        <li>Controleer of een tafel, stoel of deurpost je gewicht kan dragen</li>
      </ul>
      <h2>Je gegevens</h2>
      <p>De app bewaart alles in je browser. Maak zelf een back-up als je je voortgang niet kwijt wilt.</p>
    </article>
  );
}
