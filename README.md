# Summer Body

Een app om thuis te trainen zonder materiaal. Je kiest je trainingsdagen, volgt een programma van 4 tot 24 weken en ziet elke week de zon een stap hoger klimmen.

![Het startscherm met het programma als zonsopgang](docs/desktop.webp)

- **Website en download:** https://lukasgys.github.io/summer_body/
- **Bestanden van de website:** [summer_body](https://github.com/lukasgys/summer_body)
- **Ontwerp in Figma (eerste versie):** [Thuis trainingsschema en voedingsplan](https://www.figma.com/make/VTGevit5sjAPantDP4CB70/Thuis-trainingsschema-en-voedingsplan)
- **Van schets tot eindresultaat:** [Figma-bestand](https://www.figma.com/design/po4GE6iprBtqD2gnZKXT7f)
- **Presentatie:** [Figma Slides](https://www.figma.com/slides/pGMprpRCAy1x8rZMBgTjD9)

Op Android is het een gewone app die je van de website haalt. Op iPhone draait ze via Safari. Kies op het startscherm "Bekijk het voorbeeld" om meteen met voorbeeldgegevens rond te kijken.

## Wat de app doet

- Zeven workouts die per fase zwaarder worden: eerst techniek, dan extra sets, dan kortere rust
- Een schema dat past bij de dagen die jij kiest: met drie dagen train je borst, benen en rug
- Trainen op jouw niveau: na elke training zeg je hoe zwaar ze was, en de volgende keer past het aantal herhalingen zich aan
- Een trainingsstand met één oefening groot in beeld, een teller voor oefeningen op tijd en een scherm dat aan blijft
- Je vult in hoeveel herhalingen je echt deed, ziet wat je de vorige keer haalde en krijgt een melding bij een nieuw record
- In elke tekening kleuren de spieren die het hardst werken oranje en de spieren die meehelpen geel
- Een oefening wisselen voor een andere met dezelfde spieren
- Een overzicht van de spieren die je deze week al trainde
- Een training naar een andere dag verplaatsen zonder je reeks te verliezen
- Samen trainen: de figuur doet elke herhaling voor en een stem telt mee in jouw taal
- Een reeks die je rustdagen meetelt, credits per afgewerkte oefening, een freeze voor een gemiste dag en een pauze als je ziek bent
- Twintig trofeeën die je alleen met echte trainingen verdient
- Je kiest hoeveel tijd je hebt (10, 15, 20 of 30 minuten, of het volledige schema); de app kiest de oefeningen en sets die daarin passen, voor één training of voortaan
- Vijf levels voor duwen, trekken, benen en core: haal je het doel in twee sets, dan krijg je een zwaardere oefening
- Een uitdaging van één minuut waarin je het vier weken lang tegen jezelf opneemt
- Klanken en trillen als een set, de rust of de training klaar is, ter plekke berekend zonder geluidsbestanden en uit te zetten
- Een training van vijf minuten voor dagen waarop je geen zin hebt
- Sets afvinken met een rusttimer die ook klopt als je scherm uit was
- Tik op een oefening en je ziet met tekeningen en beweging hoe je ze uitvoert
- Bij elke oefening een lichtere versie, en een stand zonder springen
- Je BMI en je doel bij Voortgang, als je je gewicht en lengte invult
- Voeding staat standaard uit. Zet je ze aan, dan krijg je een weekmenu dat rekening houdt met je dieet, de 14 wettelijke allergenen, lactose en alles wat je niet lust
- Favoriete gerechten die vaker terugkomen
- Porties op maat, 3 tot 5 eetmomenten en calorieën alleen als je ze wilt zien
- Een eigen voedingsschema met je favorieten en je kooktijd
- Een boodschappenlijst als je die wilt, tot 6 personen, per afdeling en in hoeveelheden die je echt koopt
- Voortgang: elke geplande training, je reeks en je metingen in een grafiek
- Nederlands, Engels en Frans, met de taal van je toestel als start
- Lichte en donkere weergave, back-up en herstel
- Installeerbaar en bruikbaar zonder internet

Alles staat op het toestel van de gebruiker. Er is geen account en geen server.

## Techniek

React 18, TypeScript, React Router en Vite, met eigen CSS. De rekenregels staan los van de schermen in `src/lib` en zijn getest met Vitest.

```
npm install
npm run dev            ontwikkelen
npm test               tests
npm run build          controle van de types en build
npm run build:single   één los bestand: summerbody.html
npm run build:android  bestanden voor de Android-app in android/
node website/maak.mjs <map>   de website met de iPhone-versie, na npm run build
```

Bij elke push naar `main` test GitHub Actions de code, bouwt de Android-app en zet die op een virtuele telefoon over de vorige versie. `website/publiceer.sh` zet een geteste versie online. Daarna vraagt de app op Android zelf om de update. Het oude adres (`/Summerbody/`) stuurt door, zie `doorsturen/`.

## Eten en allergieën

Elk gerecht bestaat uit ingrediënten met hun allergenen en voedingswaarde (`src/data/foods.ts`). Past een ingrediënt niet, dan zoekt de app een vervanger en rekent ze de porties opnieuw uit. Lukt dat niet, dan valt het gerecht weg. Wie iets niet lust, krijgt ook geen verwante producten (`src/data/related.ts`): geen kikkererwten betekent ook geen hummus. Je kunt ook een hele soort kiezen, zoals alle vis. Een test loopt 3000 willekeurige combinaties na en controleert dat er nooit iets in het menu staat wat iemand niet mag.

De voedingswaarden zijn afgeronde richtwaarden. De app kent geen merken en geen sporen, dus het etiket gaat altijd voor.

## Schema en niveau

`schedule` in `src/lib/program.ts` verdeelt de zeven trainingen over de gekozen dagen, de belangrijkste eerst. `src/lib/level.ts` leidt het niveau af uit de laatste training en het antwoord daarop. Er is dus geen aparte teller die uit de pas kan lopen.

## Talen en tekeningen

De teksten staan in `src/i18n`: de schermen in `ui.ts`, de trainingen in `training.ts`, het eten in `food.ts` en de privacytekst en voorwaarden in `legal.ts`. Het Nederlands is de sleutel, dus een ontbrekende vertaling valt meteen op in de tests.

De tekeningen zijn geen losse afbeeldingen. `src/data/poses.ts` beschrijft per houding waar de gewrichten staan, `src/lib/body.ts` legt er een lichaam met spieren omheen en `src/components/Figure.tsx` maakt er een SVG van. Welke spieren kleuren, staat per oefening in `src/data/muscles.ts`. Zo werken de tekeningen zonder internet. Welke houdingen en uitleg bij een oefening horen, staat in `src/data/howto.ts`.

Omdat elke houding uit gewrichten bestaat, kan de app ook de standen ertussen berekenen. Zo beweegt een tekening zonder dat er een video nodig is (`src/data/moves.ts`). Wie op zijn toestel minder beweging instelt, start ze zelf.

## Reeks, credits en trofeeën

`src/lib/streak.ts` leidt de reeks af uit je schema en je trainingen. Een rustdag breekt ze niet. `src/lib/trophies.ts` rekent de trofeeën telkens opnieuw uit wat je echt deed, dus er is niets te koop en er kan niets uit de pas lopen. De stem bij samen trainen (`src/lib/voice.ts`) is die van het toestel zelf. Heeft een toestel geen stem in de gekozen taal, dan hoor je een tik per herhaling.

## Android

De app is ingepakt met Capacitor. Hoe je hem bouwt, ondertekent en in Google Play zet, staat in [docs/play-store.md](docs/play-store.md).

## Wat er veranderde in versie 2

- Een afgeronde workout wordt nu bewaard. Vroeger was je voortgang weg na het herladen.
- Verzonnen cijfers (calorieën verbrand, "Gold", vaste badges) zijn vervangen door je echte voortgang.
- Wie terugkeert komt niet meer in de setup terecht, en gegevens uit versie 1 blijven behouden.
- Weken en reeksen kloppen, ook rond middernacht, de zomertijd en rustdagen.
- Geen calorietekort voor minderjarigen of bij een laag gewicht.
- Van 50 naar 6 pakketten.

De eerste versie staat onder de tag [`v1-origineel`](https://github.com/lukasgys/Summerbody/tree/v1-origineel).
