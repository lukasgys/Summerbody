# Summer Body

Een app om thuis te trainen zonder materiaal. Je kiest je trainingsdagen, volgt een programma van 4 tot 24 weken en ziet elke week de zon een stap hoger klimmen.

![Het startscherm met het programma als zonsopgang](docs/desktop.webp)

- **Live:** https://r1075032.github.io/Summerbody/
- **Ontwerp in Figma (eerste versie):** [Thuis trainingsschema en voedingsplan](https://www.figma.com/make/VTGevit5sjAPantDP4CB70/Thuis-trainingsschema-en-voedingsplan)
- **Wireframes en nieuwe iteratie:** [Figma-pagina](https://www.figma.com/design/humpluMSmWidmJHkqiQh7j?node-id=5-29)
- **Presentatie:** [Figma Slides](https://www.figma.com/slides/pGMprpRCAy1x8rZMBgTjD9)

Kies op het startscherm "Bekijk het voorbeeld" om meteen met voorbeeldgegevens rond te kijken.

## Wat de app doet

- Zeven workouts die per fase zwaarder worden: eerst techniek, dan extra sets, dan kortere rust
- Sets afvinken met een rusttimer die ook klopt als je scherm uit was
- Een voedingsplan met porties op maat van je profiel, plus een boodschappenlijst per dag of week
- Voortgang: elke geplande training, je reeks en je metingen in een grafiek
- Lichte en donkere weergave, back-up en herstel
- Installeerbaar en bruikbaar zonder internet

Alles staat in de browser van de gebruiker. Er is geen account en geen server.

## Techniek

React 18, TypeScript, React Router en Vite, met eigen CSS. De rekenregels staan los van de schermen in `src/lib` en zijn getest met Vitest.

```
npm install
npm run dev            ontwikkelen
npm test               tests
npm run build          controle van de types en build
npm run build:single   één los bestand: summerbody.html
```

Bij elke push naar `main` test, bouwt en publiceert GitHub Actions de app. Daarvoor staat bij *Settings > Pages* de bron op *GitHub Actions*.

## Wat er veranderde in versie 2

- Een afgeronde workout wordt nu bewaard. Vroeger was je voortgang weg na het herladen.
- Verzonnen cijfers (calorieën verbrand, "Gold", vaste badges) zijn vervangen door je echte voortgang.
- Wie terugkeert komt niet meer in de setup terecht, en gegevens uit versie 1 blijven behouden.
- Weken en reeksen kloppen, ook rond middernacht, de zomertijd en rustdagen.
- Geen calorietekort voor minderjarigen of bij een laag gewicht.
- Van 50 naar 6 pakketten.

De eerste versie staat onder de tag [`v1-origineel`](https://github.com/r1075032/Summerbody/tree/v1-origineel).
