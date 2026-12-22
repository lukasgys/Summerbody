import { menus } from '../data/meals';
import type { Activity, DayKey, DayMenu, Gender, Goal, Meal, MealSlot, Profile } from './types';

export const SLOTS: { key: MealSlot; name: string; time: string }[] = [
  { key: 'breakfast', name: 'Ontbijt', time: '7:00' },
  { key: 'snack1', name: 'Tussendoor', time: '10:00' },
  { key: 'lunch', name: 'Lunch', time: '12:30' },
  { key: 'snack2', name: 'Vieruurtje', time: '16:00' },
  { key: 'dinner', name: 'Avondeten', time: '19:00' },
];

export const GOALS: { key: Goal; name: string; description: string }[] = [
  { key: 'cut', name: 'Afvallen', description: 'Vet verliezen, spieren behouden' },
  { key: 'maintain', name: 'Op gewicht blijven', description: 'Fitter worden zonder te wisselen in gewicht' },
  { key: 'bulk', name: 'Spieren opbouwen', description: 'Meer eten dan je verbruikt' },
];

export const ACTIVITIES: { key: Activity; name: string; description: string; factor: number }[] = [
  { key: 'sedentary', name: 'Zittend', description: 'Weinig beweging', factor: 1.2 },
  { key: 'light', name: 'Licht actief', description: '1 tot 3 dagen sport per week', factor: 1.375 },
  { key: 'moderate', name: 'Actief', description: '3 tot 5 dagen sport per week', factor: 1.55 },
  { key: 'active', name: 'Heel actief', description: '6 tot 7 dagen sport per week', factor: 1.725 },
  { key: 'veryActive', name: 'Topsport', description: 'Elke dag zwaar trainen', factor: 1.9 },
];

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
      note = 'Je groeit nog. Daarom rekenen we zonder calorietekort. Wil je afvallen, vraag dan raad aan je huisarts.';
    } else if (bmi(profile) < 18.5) {
      note = 'Je gewicht is laag voor je lengte. Daarom rekenen we zonder calorietekort. Praat er eens over met je huisarts.';
    } else {
      kcal = Math.max(maintenance - 500, bmr, MIN_KCAL[gender]);
    }
  }

  const protein = weight * 1.6;
  const fat = weight * 0.8;
  const carbs = Math.max(0, (kcal - protein * 4 - fat * 9) / 4);
  return { kcal: Math.round(kcal), protein: Math.round(protein), carbs: Math.round(carbs), fat: Math.round(fat), note };
}

export const menuTotal = (menu: DayMenu) => SLOTS.reduce((sum, s) => sum + menu[s.key].kcal, 0);

/** Hoeveel groter of kleiner de porties moeten zijn, in stappen van 5%. */
export function portionFactor(menu: DayMenu, targetKcal: number): number {
  const factor = Math.round((targetKcal / menuTotal(menu)) * 20) / 20;
  return Math.min(2, Math.max(0.6, factor));
}

const AMOUNT = /^(\d+)(g|ml) /;

/** Past gram en milliliter aan; losse stuks zoals "1 banaan" blijven heel. */
export function scaleItem(item: string, factor: number): string {
  return item.replace(AMOUNT, (_, amount, unit) => `${Math.max(5, Math.round((Number(amount) * factor) / 5) * 5)} ${unit} `);
}

export function scaleMeal(meal: Meal, factor: number): Meal {
  const scale = (n: number) => Math.round(n * factor);
  return {
    ...meal,
    kcal: scale(meal.kcal),
    protein: scale(meal.protein),
    carbs: scale(meal.carbs),
    fat: scale(meal.fat),
    items: meal.items.map((item) => scaleItem(item, factor)),
  };
}

/** Telt gelijke ingrediënten van de gekozen dagen bij elkaar op. */
export function shoppingList(days: DayKey[], targetKcal: number): string[] {
  const weighed = new Map<string, { amount: number; unit: string }>();
  const loose = new Map<string, number>();
  for (const day of days) {
    const factor = portionFactor(menus[day], targetKcal);
    for (const { key } of SLOTS) {
      for (const raw of menus[day][key].items) {
        const item = scaleItem(raw, factor);
        const match = item.match(/^(\d+) (g|ml) (.+)$/);
        if (match) {
          const id = `${match[3].toLowerCase()}|${match[2]}`;
          weighed.set(id, { amount: (weighed.get(id)?.amount ?? 0) + Number(match[1]), unit: match[2] });
        } else {
          loose.set(item, (loose.get(item) ?? 0) + 1);
        }
      }
    }
  }
  const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
  return [
    ...[...weighed].map(([id, v]) => `${capital(id.split('|')[0])}, ${v.amount} ${v.unit}`),
    ...[...loose].map(([name, count]) => (count > 1 ? `${capital(name)} (${count} keer)` : capital(name))),
  ].sort((a, b) => a.localeCompare(b, 'nl'));
}

export const TIPS = [
  'Drink ongeveer 1,5 tot 2 liter water per dag, en meer als je traint of als het warm is.',
  'Mik op 1,6 tot 2 gram eiwit per kilo lichaamsgewicht, verspreid over de dag.',
  'Kies volkoren granen, havermout, quinoa of zoete aardappel als basis.',
  'Kook vooruit voor drukke dagen, dan kies je minder snel voor iets kant-en-klaars.',
  'Eet een paar uur voor je training. Vlak ervoor volstaat een stuk fruit.',
];
