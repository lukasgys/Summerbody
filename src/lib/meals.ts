import { AISLES, foods, type FoodId } from '../data/foods';
import { localize, t } from '../i18n';
import { buyFood, describeFood, dishText, foodName } from './foodText';
import { PANTRY } from '../data/shop';
import { RELATED } from '../data/related';
import { recipes, type Course, type Ingredient, type Recipe } from '../data/recipes';
import { DAYS } from './program';
import type { Avoid, CustomPlan, DayKey, Diet, FoodPrefs, MealSlot } from './types';

export const DIETS: { key: Diet; name: string; description?: string }[] = localize<{ key: Diet; name: string; description?: string }>([
  { key: 'alles', name: 'Ik eet alles' },
  { key: 'geenVarken', name: 'Geen varkensvlees' },
  { key: 'pescotarisch', name: 'Geen vlees, wel vis' },
  { key: 'vegetarisch', name: 'Vegetarisch', description: 'Geen vlees en geen vis' },
  { key: 'veganistisch', name: 'Veganistisch', description: 'Niets van dieren' },
], 'name', 'description');

export const defaultFood = (): FoodPrefs => ({ diet: 'alles', avoid: [], dislikes: [], moments: 4, showKcal: false, swaps: {}, liked: {} });
export const defaultCustom = (): CustomPlan => ({
  on: false, favorites: [], maxMinutes: 30, cookTwice: false, sameBreakfast: false, seed: 1,
});

const MEAT = ['vlees', 'varken'];
const DIET_BLOCKS: Record<Diet, { kinds: string[]; allergens: Avoid[] }> = {
  alles: { kinds: [], allergens: [] },
  geenVarken: { kinds: ['varken'], allergens: [] },
  pescotarisch: { kinds: MEAT, allergens: [] },
  vegetarisch: { kinds: [...MEAT, 'vis'], allergens: ['vis', 'schaaldieren', 'weekdieren'] },
  // Ook samengestelde producten zoals glutenvrij brood met ei vallen weg.
  veganistisch: { kinds: [...MEAT, 'vis', 'zuivel', 'ei', 'honing'], allergens: ['melk', 'ei', 'vis', 'schaaldieren', 'weekdieren'] },
};

/** Mag dit ingrediënt niet op het bord van deze gebruiker? */
export function isBlocked(id: FoodId, prefs: Pick<FoodPrefs, 'diet' | 'avoid' | 'dislikes'>): boolean {
  const food = foods[id];
  const diet = DIET_BLOCKS[prefs.diet];
  return (
    prefs.dislikes.some((d) => d === id || RELATED[d]?.includes(id)) ||
    diet.kinds.includes(food.kind) ||
    (prefs.avoid.includes('lactose') && Boolean(food.lactose)) ||
    food.allergens.some((a) => prefs.avoid.includes(a) || diet.allergens.includes(a))
  );
}

/** Zoekt de dichtstbijzijnde vervanger die wel mag en nog niet in het gerecht zit. */
function replacement(id: FoodId, prefs: FoodPrefs, used: Set<FoodId>): FoodId | undefined {
  const queue = [...(foods[id].swaps as FoodId[])];
  const seen = new Set<FoodId>([id]);
  for (const next of queue) {
    if (seen.has(next)) continue;
    seen.add(next);
    if (!isBlocked(next, prefs) && !used.has(next)) return next;
    queue.push(...(foods[next].swaps as FoodId[]));
  }
  return undefined;
}

export interface Dish {
  id: string;
  course: Course;
  name: string;
  minutes: number;
  ingredients: Ingredient[];
  steps: string[];
  /** Aantal ingrediënten dat vervangen of weggelaten is. */
  changed: number;
}

/** Past een recept aan iemands voorkeuren aan, of geeft niets als dat niet lukt. */
export function adapt(recipe: Recipe, prefs: FoodPrefs): Dish | undefined {
  if (recipe.about?.some((id) => prefs.dislikes.includes(id))) return undefined;
  const used = new Set(recipe.ingredients.filter((i) => !isBlocked(i.food, prefs)).map((i) => i.food));
  const names = new Map<string, FoodId>();
  const ingredients: Ingredient[] = [];
  let changed = 0;
  for (const item of recipe.ingredients) {
    let food: FoodId | undefined = item.food;
    if (isBlocked(food, prefs)) {
      changed++;
      food = replacement(food, prefs, used);
      if (!food) {
        if (item.optional) continue;
        return undefined;
      }
      used.add(food);
    }
    names.set(item.food, food);
    ingredients.push({ ...item, food });
  }
  return { ...recipe, ...dishText(recipe, names), ingredients, changed };
}

const COURSE: Record<MealSlot, Course> = {
  breakfast: 'ontbijt', snack1: 'tussendoor', lunch: 'lunch', snack2: 'tussendoor', dinner: 'diner',
};

export const slotsFor = (moments: FoodPrefs['moments']): MealSlot[] =>
  moments === 3 ? ['breakfast', 'lunch', 'dinner']
    : moments === 4 ? ['breakfast', 'lunch', 'snack2', 'dinner']
      : ['breakfast', 'snack1', 'lunch', 'snack2', 'dinner'];

/** Alle gerechten die mogen; wat het dichtst bij het recept blijft staat vooraan. */
export function options(slot: MealSlot, prefs: FoodPrefs): Dish[] {
  return recipes
    .filter((r) => r.course === COURSE[slot])
    .map((r) => adapt(r, prefs))
    .filter((d): d is Dish => d !== undefined)
    .sort((a, b) => a.changed - b.changed);
}

export type DayMenu = Partial<Record<MealSlot, Dish>>;
export type WeekMenu = Record<DayKey, DayMenu>;

function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Een nieuw hartje telt pas vanaf de volgende week, zodat het menu en de boodschappen van nu blijven kloppen. */
const isLiked = (id: string, prefs: FoodPrefs, monday: string) => prefs.liked[id] !== undefined && prefs.liked[id] < monday;

/** Kiest gerechten op maat: favorieten vaker, zonder steeds hetzelfde te eten. */
function customWeek(prefs: FoodPrefs, plan: CustomPlan, monday: string): WeekMenu {
  const next = random(plan.seed * 7919 + Number(monday.replaceAll('-', '')));
  const week = Object.fromEntries(DAYS.map((d) => [d.key, {}])) as WeekMenu;
  const uses = new Map<string, number>();
  for (const slot of slotsFor(prefs.moments)) {
    const all = options(slot, prefs);
    // Past niets in de gekozen tijd, neem dan wat het snelst klaar is.
    const limit = Math.max(plan.maxMinutes, Math.min(...all.map((d) => d.minutes)) + 5);
    const pool = all.filter((d) => d.minutes <= limit);
    let previous: Dish | undefined;
    DAYS.forEach((day, i) => {
      const repeat = (slot === 'breakfast' && plan.sameBreakfast && i > 0) || (slot === 'dinner' && plan.cookTwice && i % 2 === 1);
      if (!repeat) {
        const today = Object.values(week[day.key]).map((d) => d.id);
        const score = (d: Dish) =>
          (uses.get(d.id) ?? 0) * 10 +
          (d.id === previous?.id ? 20 : 0) +
          (today.includes(d.id) ? 20 : 0) +
          d.changed -
          Math.min(2, d.ingredients.filter((x) => plan.favorites.includes(x.food)).length) * 9 -
          (isLiked(d.id, prefs, monday) ? 14 : 0) +
          next() * 4;
        previous = pool.map((d) => ({ d, s: score(d) })).sort((a, b) => a.s - b.s)[0]?.d;
      }
      if (!previous) return;
      uses.set(previous.id, (uses.get(previous.id) ?? 0) + 1);
      week[day.key][slot] = previous;
    });
  }
  return week;
}

/** Het gewone weekmenu: elke week hetzelfde, aangepast aan wat iemand niet eet. Favorieten staan er drie dagen per week op. */
function basicWeek(prefs: FoodPrefs, monday: string): WeekMenu {
  const week = Object.fromEntries(DAYS.map((d) => [d.key, {}])) as WeekMenu;
  for (const slot of slotsFor(prefs.moments)) {
    const pool = options(slot, prefs);
    const favorites = pool.filter((d) => isLiked(d.id, prefs, monday));
    const others = pool.filter((d) => !favorites.includes(d));
    const offset = slot === 'snack1' ? Math.ceil(pool.length / 2) : 0;
    DAYS.forEach((day, i) => {
      const turn = slot === 'snack1' ? i % 2 === 0 && i < 6 : i % 2 === 1;
      const list = others.length && favorites.length ? (turn ? favorites : others) : pool;
      if (list.length) week[day.key][slot] = list === favorites ? list[(i >> 1) % list.length] : list[(i + offset) % list.length];
    });
  }
  return week;
}

export const swapKey = (day: DayKey, slot: MealSlot, custom: boolean, monday: string) =>
  custom ? `${monday}|${day}-${slot}` : `${day}-${slot}`;

export function weekMenu(prefs: FoodPrefs, plan: CustomPlan, monday: string): WeekMenu {
  const custom = plan.on;
  const week = custom ? customWeek(prefs, plan, monday) : basicWeek(prefs, monday);
  for (const { key: day } of DAYS) {
    for (const slot of slotsFor(prefs.moments)) {
      const recipe = recipes.find((r) => r.id === prefs.swaps[swapKey(day, slot, custom, monday)]);
      // Een eerder gekozen gerecht telt alleen nog als het bij de huidige voorkeuren past.
      const dish = recipe?.course === COURSE[slot] ? adapt(recipe, prefs) : undefined;
      if (dish) week[day][slot] = dish;
    }
  }
  return week;
}

/** Fruit en groenten mogen per half stuk, de rest blijft heel. */
const HALVES: FoodId[] = ['banaan', 'appel', 'peer', 'mandarijn', 'paprika'];

export function portion({ food, amount }: Ingredient, factor: number): number {
  const { piece } = foods[food];
  const scaled = amount * factor;
  if (piece) {
    const step = HALVES.includes(food) ? 0.5 : 1;
    return Math.max(step, Math.round(scaled / piece[0] / step) * step) * piece[0];
  }
  return scaled >= 20 ? Math.round(scaled / 5) * 5 : Math.max(1, Math.round(scaled));
}

export interface Totals {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Plate extends Dish, Totals {
  items: string[];
}

const add = (rows: { food: FoodId; amount: number }[]): Totals => {
  const sum = (i: number) => Math.round(rows.reduce((n, r) => n + (foods[r.food].per100[i] * r.amount) / 100, 0));
  return { kcal: sum(0), protein: sum(1), carbs: sum(2), fat: sum(3) };
};

export function plate(dish: Dish, factor: number): Plate {
  const rows = dish.ingredients.map((i) => ({ food: i.food, amount: portion(i, factor) }));
  return { ...dish, ...add(rows), items: rows.map((r) => describeFood(r.food, r.amount)) };
}

const MAX_FACTOR = 2.2;

/** Hoeveel groter of kleiner de porties zijn dan in het recept. */
export function portionFactor(menu: DayMenu, targetKcal: number): number {
  const base = Object.values(menu).reduce((n, d) => n + add(d.ingredients).kcal, 0);
  return base ? Math.min(MAX_FACTOR, Math.max(0.6, targetKcal / base)) : 1;
}

export interface ShoppingGroup {
  name: string;
  /** Staat waarschijnlijk nog in de kast. */
  pantry?: boolean;
  items: { food: FoodId; text: string; detail?: string }[];
}

/** Telt de gekozen dagen op, per afdeling van de winkel. Wat vandaag al gegeten is, hoeft niet meer. */
export function shoppingList(days: { menu: DayMenu; eaten?: MealSlot[] }[], targetKcal: number, persons = 1): ShoppingGroup[] {
  const total = new Map<FoodId, number>();
  for (const { menu, eaten = [] } of days) {
    const factor = portionFactor(menu, targetKcal);
    for (const [slot, dish] of Object.entries(menu)) {
      if (eaten.includes(slot as MealSlot)) continue;
      for (const item of dish.ingredients) total.set(item.food, (total.get(item.food) ?? 0) + portion(item, factor) * persons);
    }
  }
  const aisles = AISLES.map(({ name, foods: ids }): ShoppingGroup => ({
    name,
    items: ids.filter((id) => total.has(id) && !PANTRY.includes(id)).map((id) => ({ food: id, ...buyFood(id, total.get(id)!) })),
  }));
  const pantry = { name: t('Heb je dit nog in huis?'), pantry: true, items: PANTRY.filter((id) => total.has(id)).map((id) => ({ food: id, text: foodName(id) })) };
  return [...aisles, pantry].filter((g) => g.items.length);
}
