import type { Lang } from './index';

/** Een tussentitel, een alinea of een lijst. {mail} wordt een maillink. */
export type Block = { h: string } | { p: string } | { ul: string[] };
interface Page {
  title: string;
  blocks: Block[];
}

export const privacy: Record<Lang, Page> = {
  nl: {
    title: 'Privacy van Summer Body',
    blocks: [
      { p: 'Dit geldt voor de website en de Android-app Summer Body, gemaakt door Lukas Gys. Laatst aangepast op 25 december 2026.' },
      { p: 'Summer Body heeft geen account en geen eigen server. Wat je invult, blijft op je toestel. Wij kunnen het niet zien.' },
      { h: 'Wat de app op je toestel bewaart' },
      { ul: [
        'Je profiel, als je het invult: gewicht, lengte, leeftijd en doel, en bij voeding ook je geslacht en activiteit',
        'Je allergieën, intoleranties en eetvoorkeuren',
        'Je schema, de trainingen die je hebt gedaan en hoe zwaar je ze vond',
        'Je metingen, glazen water en afgevinkte maaltijden',
        'Je levels en je pogingen bij de uitdaging van de week',
        'Je reeks, credits en trofeeën, en de dagen waarop je je reeks pauzeert omdat je ziek bent',
        'Je boodschappenlijst en voor hoeveel personen je kookt',
        'Je instellingen, zoals de taal, de weergave en het uur van je herinnering',
      ] },
      { p: 'De app gebruikt dit alleen om je menu, porties, trainingen, reeks en herinneringen te berekenen. Dat gebeurt op je toestel.' },
      { h: 'Wat de app niet doet' },
      { p: 'Er zijn geen trackingcookies, geen statistieken en geen reclame. We verkopen of delen je gegevens niet.' },
      { h: 'Wat anderen wel verwerken' },
      { ul: [
        'GitHub toont de website en bewaart de app die je downloadt. De Android-app kijkt er bij het openen of er een nieuwe versie is. We sturen daarbij niets over jou mee, maar GitHub ziet wel je IP-adres en kan het bewaren om de dienst te beveiligen.',
        'Train je samen met de stem, dan leest de spraakfunctie van je toestel de oefeningen en getallen voor. Je profiel gaat daar niet naartoe.',
        'Deel je zelf je voortgang of een back-up, dan ontvangt de app of persoon die je kiest die gegevens.',
      ] },
      { h: 'Je gegevens meenemen of wissen' },
      { p: 'Bij de instellingen maak je een back-up of wis je alles. Verwijder je de app, of wis je de gegevens van je browser, dan is alles weg. We bewaren zelf niets, dus er blijft niets achter.' },
      { h: 'Vragen' },
      { p: 'Mail naar {mail}.' },
    ],
  },
  en: {
    title: 'Summer Body privacy policy',
    blocks: [
      { p: 'This applies to the Summer Body website and Android app, made by Lukas Gys. Last updated on 25 December 2026.' },
      { p: 'Summer Body has no accounts and no server of its own. What you enter stays on your device. We cannot see it.' },
      { h: 'What the app stores on your device' },
      { ul: [
        'Your profile, if you fill it in: weight, height, age and goal, and for food also your sex and activity',
        'Your allergies, intolerances and food preferences',
        'Your schedule, the workouts you have done and how hard you found them',
        'Your measurements, glasses of water and checked meals',
        'Your levels and your attempts at the challenge of the week',
        'Your streak, credits and trophies, and the days you pause your streak because you are ill',
        'Your shopping list and how many people you cook for',
        'Your settings, such as the language, the display and your reminder time',
      ] },
      { p: 'The app only uses this to work out your menu, portions, workouts, streak and reminders. That happens on your device.' },
      { h: 'What the app does not do' },
      { p: 'There are no tracking cookies, no statistics and no ads. We do not sell or share your data.' },
      { h: 'What others do process' },
      { ul: [
        'GitHub hosts the website and the app you download. When you open the Android app, it checks there for a new version. We send nothing about you, but GitHub does see your IP address and may store it to keep the service secure.',
        'If you train along with the voice, your device’s speech feature reads out the exercises and numbers. Your profile is not sent to it.',
        'If you share your progress or a backup yourself, the app or person you choose receives that data.',
      ] },
      { h: 'Taking or deleting your data' },
      { p: 'In the settings you can make a backup or delete everything. If you remove the app, or clear your browser data, everything is gone. We store nothing ourselves, so nothing is left behind.' },
      { h: 'Questions' },
      { p: 'Email {mail}.' },
    ],
  },
  fr: {
    title: 'Confidentialité de Summer Body',
    blocks: [
      { p: 'Ce texte concerne le site et l’application Android Summer Body, créés par Lukas Gys. Dernière mise à jour le 25 décembre 2026.' },
      { p: 'Summer Body n’a ni compte ni serveur propre. Ce que tu saisis reste sur ton appareil. Nous ne pouvons pas le voir.' },
      { h: 'Ce que l’application garde sur ton appareil' },
      { ul: [
        'Ton profil, si tu le remplis : poids, taille, âge et objectif, et pour les repas aussi ton sexe et ton activité',
        'Tes allergies, intolérances et préférences alimentaires',
        'Ton programme, les séances que tu as faites et leur difficulté pour toi',
        'Tes mesures, verres d’eau et repas cochés',
        'Tes niveaux et tes essais au défi de la semaine',
        'Ta série, tes crédits et tes trophées, et les jours où tu mets ta série en pause parce que tu es malade',
        'Ta liste de courses et le nombre de personnes pour qui tu cuisines',
        'Tes réglages, comme la langue, l’affichage et l’heure du rappel',
      ] },
      { p: 'L’application s’en sert uniquement pour calculer ton menu, tes portions, tes séances, ta série et tes rappels. Cela se passe sur ton appareil.' },
      { h: 'Ce que l’application ne fait pas' },
      { p: 'Il n’y a ni cookies de suivi, ni statistiques, ni publicité. Nous ne vendons et ne partageons pas tes données.' },
      { h: 'Ce que d’autres traitent' },
      { ul: [
        'GitHub héberge le site et l’application que tu télécharges. À l’ouverture, l’application Android y vérifie s’il existe une nouvelle version. Nous n’envoyons rien sur toi, mais GitHub voit ton adresse IP et peut la conserver pour sécuriser le service.',
        'Si tu t’entraînes avec la voix, la fonction vocale de ton appareil lit les exercices et les nombres. Ton profil ne lui est pas transmis.',
        'Si tu partages toi-même tes progrès ou une sauvegarde, l’application ou la personne choisie reçoit ces données.',
      ] },
      { h: 'Emporter ou effacer tes données' },
      { p: 'Dans les réglages, tu peux faire une sauvegarde ou tout effacer. Si tu supprimes l’application ou les données de ton navigateur, tout disparaît. Nous ne conservons rien, donc il ne reste rien.' },
      { h: 'Questions' },
      { p: 'Écris à {mail}.' },
    ],
  },
};

export const terms: Record<Lang, Page> = {
  nl: {
    title: 'Voorwaarden',
    blocks: [
      { p: "Summer Body is een studentenproject met trainingsschema's en maaltijdideeën. Je gebruikt de app op eigen verantwoordelijkheid." },
      { h: 'Geen medisch advies' },
      { p: "De schema's en calorieën zijn algemene richtlijnen. Overleg met je huisarts voor je begint als je een blessure of aandoening hebt, zwanger bent of medicatie neemt." },
      { h: 'Allergieën' },
      { p: 'De app laat ingrediënten weg op basis van wat jij aanvinkt en van de wettelijke lijst met allergenen. Ze kent niet elk merk en geen sporen. Lees altijd het etiket. Ben je ernstig allergisch, vertrouw dan nooit alleen op deze app.' },
      { p: 'Calorieën en voedingswaarden zijn afgeronde richtwaarden.' },
      { h: 'Train veilig' },
      { ul: [
        'Stop bij pijn, duizeligheid of kortademigheid',
        'Kies minder herhalingen als je techniek verslapt',
        'Controleer of een tafel, stoel of deurpost je gewicht kan dragen',
        'De tekeningen tonen de beweging. Ze vervangen geen begeleiding door een trainer',
      ] },
      { h: 'Je gegevens' },
      { p: 'De app bewaart alles op je toestel. Maak zelf een back-up als je je voortgang niet kwijt wilt.' },
    ],
  },
  en: {
    title: 'Terms',
    blocks: [
      { p: 'Summer Body is a student project with workout plans and meal ideas. You use the app at your own risk.' },
      { h: 'Not medical advice' },
      { p: 'The plans and calories are general guidelines. Talk to your doctor before you start if you have an injury or condition, are pregnant or take medication.' },
      { h: 'Allergies' },
      { p: 'The app leaves out ingredients based on what you tick and on the legal list of allergens. It does not know every brand or any traces. Always read the label. If you have a severe allergy, never rely on this app alone.' },
      { p: 'Calories and nutritional values are rounded guideline values.' },
      { h: 'Train safely' },
      { ul: [
        'Stop if you feel pain, dizziness or shortness of breath',
        'Do fewer reps if your technique slips',
        'Check that a table, chair or door frame can hold your weight',
        'The drawings show the movement. They do not replace guidance from a trainer',
      ] },
      { h: 'Your data' },
      { p: 'The app stores everything on your device. Make a backup yourself if you do not want to lose your progress.' },
    ],
  },
  fr: {
    title: 'Conditions',
    blocks: [
      { p: 'Summer Body est un projet étudiant avec des programmes d’entraînement et des idées de repas. Tu utilises l’application sous ta propre responsabilité.' },
      { h: 'Pas un avis médical' },
      { p: 'Les programmes et les calories sont des indications générales. Consulte ton médecin avant de commencer si tu as une blessure ou une maladie, si tu es enceinte ou si tu prends des médicaments.' },
      { h: 'Allergies' },
      { p: 'L’application écarte des ingrédients selon ce que tu coches et selon la liste légale des allergènes. Elle ne connaît ni toutes les marques ni les traces. Lis toujours l’étiquette. En cas d’allergie grave, ne te fie jamais uniquement à cette application.' },
      { p: 'Les calories et valeurs nutritionnelles sont des valeurs indicatives arrondies.' },
      { h: 'Entraîne-toi en sécurité' },
      { ul: [
        'Arrête en cas de douleur, de vertige ou d’essoufflement anormal',
        'Fais moins de répétitions si ta technique se dégrade',
        'Vérifie qu’une table, une chaise ou un montant de porte supporte ton poids',
        'Les dessins montrent le mouvement. Ils ne remplacent pas un entraîneur',
      ] },
      { h: 'Tes données' },
      { p: 'L’application garde tout sur ton appareil. Fais une sauvegarde si tu ne veux pas perdre tes progrès.' },
    ],
  },
};
