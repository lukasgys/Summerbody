# Summer Body in Google Play

## Bouwen

Nodig: Node 24, Android Studio (met JDK 21 of nieuwer).

```
npm ci
npm run build:android
npx cap open android
```

In Android Studio: *Build > Generate Signed App Bundle*. Kies de eerste keer *Create new* voor je sleutel. Bewaar het sleutelbestand en het wachtwoord buiten deze map en maak er een kopie van.

GitHub Actions bouwt bij elk pull request ook een testversie (`.github/workflows/android.yml`). Je vindt ze daar bij *Artifacts*.

## Elke nieuwe versie

Verhoog `versionCode` met 1 en pas `versionName` aan in `android/app/build.gradle`. Google Play weigert een nummer dat al gebruikt is.

## Verkoop aanzetten

De eerste versie is gratis en toont het eigen voedingsschema niet. Zet de verkoop pas aan als dit klaar is:

1. Een betalingsprofiel in de Play Console.
2. Een eenmalig product met de id `eigen_voedingsschema`, actief en met een prijs.
3. Bouwen met de verkoop aan. In PowerShell: `$env:VITE_VERKOOP='ja'; npm run build:android`

Test eerst met een licentietester, dan betaal je niets. De app vraagt bij elke start aan Google Play of de aankoop er is. Er is geen server die dat extra controleert.
