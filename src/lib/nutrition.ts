import type { FoodId } from '../data/foods';
import type { Activity, Gender, Goal, MealSlot, Profile } from './types';
import { localize, t, type Key } from '../i18n';

export const SLOTS: { key: MealSlot; name: string; time: string }[] = localize<{ key: MealSlot; name: string; time: string }>([
  { key: 'breakfast', name: 'Ontbijt', time: '7:00' },
  { key: 'snack1', name: 'Tussendoor', time: '10:00' },
  { key: 'lunch', name: 'Lunch', time: '12:30' },
  { key: 'snack2', name: 'Vieruurtje', time: '16:00' },
  { key: 'dinner', name: 'Avondeten', time: '19:00' },
], 'name');

export const GOALS: { key: Goal; name: string; description: string }[] = localize<{ key: Goal; name: string; description: string }>([
  { key: 'cut', name: 'Afvallen', description: 'Rustig, met een klein tekort' },
  { key: 'maintain', name: 'Op gewicht blijven', description: 'Fitter worden zonder te wisselen in gewicht' },
  { key: 'bulk', name: 'Spieren opbouwen', description: 'Iets meer eten dan je verbruikt' },
], 'name', 'description');

export const ACTIVITIES: { key: Activity; name: string; description: string; factor: number }[] = localize<{ key: Activity; name: string; description: string; factor: number }>([
  { key: 'sedentary', name: 'Zittend', description: 'Weinig beweging', factor: 1.2 },
  { key: 'light', name: 'Licht actief', description: '1 tot 3 dagen sport per week', factor: 1.375 },
  { key: 'moderate', name: 'Actief', description: '3 tot 5 dagen sport per week', factor: 1.55 },
  { key: 'active', name: 'Heel actief', description: '6 tot 7 dagen sport per week', factor: 1.725 },
  { key: 'veryActive', name: 'Topsport', description: 'Elke dag zwaar trainen', factor: 1.9 },
], 'name', 'description');

/** Een klein tekort: ongeveer een kilo per maand, goed vol te houden naast je training. */
const DEFICIT = 300;

const MIN_KCAL: Record<Gender, number> = { male: 1500, female: 1200 };

export interface Target {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Uitleg wanneer het gekozen doel om gezondheidsredenen is aangepast. */
  note?: string;
}

export const bmi = (p: Pick<Profile, 'weight' | 'height'>) => p.weight / (p.height / 100) ** 2;

/** Dagelijkse behoefte volgens de formule van Mifflin-St Jeor. */
export function dailyTarget(profile: Profile): Target {
  const { weight, height, age, gender, goal, activity } = profile;
  const bmr = 10 * weight + 6.25 * height - 5 * age + (gender === 'male' ? 5 : -161);
  const maintenance = bmr * ACTIVITIES.find((a) => a.key === activity)!.factor;

  let kcal = maintenance;
  let note: string | undefined;
  if (goal === 'bulk') kcal += 300;
  if (goal === 'cut') {
    if (age < 18) {
      note = t('Je groeit nog. Daarom rekenen we zonder calorietekort. Wil je afvallen, vraag dan raad aan je huisarts.');
    } else if (bmi(profile) < 18.5) {
      note = t('Je gewicht is laag voor je lengte. Daarom rekenen we zonder calorietekort. Praat er eens over met je huisarts.');
    } else {
      kcal = Math.max(maintenance - DEFICIT, bmr, MIN_KCAL[gender]);
    }
  }

  const protein = weight * 1.6;
  const fat = weight * 0.8;
  const carbs = Math.max(0, (kcal - protein * 4 - fat * 9) / 4);
  return { kcal: Math.round(kcal), protein: Math.round(protein), carbs: Math.round(carbs), fat: Math.round(fat), note };
}

/** Glazen water per dag. Meer aanduiden kan niet. */
export const WATER_GOAL = 8;

/** Een tip die eten noemt, verdwijnt als iemand dat niet eet. */
export const TIP_FOODS: Partial<Record<Key, FoodId[]>> = {
  'Kies volkoren granen, havermout, quinoa of zoete aardappel als basis.': ['havermout', 'quinoa', 'zoeteAardappel'],
};
export const TIPS: Key[] = [
  'Heb je nog honger? Eet dan gerust meer. De porties zijn een richtlijn.',
  'Drink ongeveer 1,5 tot 2 liter water per dag, en meer als je traint of als het warm is.',
  'Eén dag anders eten maakt niets uit. Kijk naar je week, niet naar één maaltijd.',
  'Kies volkoren granen, havermout, quinoa of zoete aardappel als basis.',
  'Kook vooruit voor drukke dagen, dan kies je minder snel voor iets kant-en-klaars.',
  'Eet een paar uur voor je training. Vlak ervoor volstaat een stuk fruit.',
];

/** Gewicht gedeeld door lengte in het kwadraat, op één cijfer na de komma. */
export const bmiOf = ({ weight, height }: Pick<Profile, 'weight' | 'height'>) => Math.round((weight / (height / 100) ** 2) * 10) / 10;

/** De grenzen van de WHO gelden pas vanaf 18 jaar. Voor wie jonger is, zeggen we dus niets over het getal. */
export function bmiRange(profile: Profile): 'low' | 'healthy' | 'high' | undefined {
  if (profile.age < 18) return undefined;
  const bmi = bmiOf(profile);
  return bmi < 18.5 ? 'low' : bmi < 25 ? 'healthy' : 'high';
}
