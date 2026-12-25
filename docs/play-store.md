# Summer Body in Google Play

## Bouwen

Nodig: Node 24, Android Studio (met JDK 21 of nieuwer).

```
npm ci
npm run build:android
npx cap open android
```

In Android Studio: *Build > Generate Signed App Bundle*. Kies de eerste keer *Create new* voor je sleutel. Bewaar het sleutelbestand en het wachtwoord buiten deze map en maak er een kopie van.

GitHub Actions bouwt bij elk pull request ook een testversie (`.github/workflows/android.yml`). Je vindt ze daar bij *Artifacts*. De nieuwste versie van `main` staat altijd op [de downloadpagina](https://github.com/lukasgys/Summerbody/releases/tag/testversie). Die testversies krijgen een vaste testsleutel (het geheim `TEST_KEYSTORE`), zodat je ze over elkaar kunt installeren. Voor de Play Store is er een aparte sleutel.

## Elke nieuwe versie

Verhoog `versionCode` met 1 en pas `versionName` aan in `android/app/build.gradle`. Google Play weigert een nummer dat al gebruikt is.
