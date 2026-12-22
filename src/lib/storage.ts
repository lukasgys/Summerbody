import { addDays, dateOf, exercisesFor, mondayOf, sessions, sortDays, toDateKey, workoutId } from './program';
import { deviceLang, isLang } from '../i18n';
import { ALLERGENS, foods, type FoodId } from '../data/foods';
import { defaultCustom, defaultFood, DIETS } from './meals';
import type { AppState, Completion, DayKey, FoodPrefs, Measurement } from './types';

const KEY = 'summerbody';

export function defaultState(today = new Date()): AppState {
  return {
    version: 2,
    setupDone: false,
    demo: false,
    lang: deviceLang(),
    theme: typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    plan: { startDate: toDateKey(today), totalWeeks: 12, trainingDays: ['tuesday', 'wednesday', 'thursday', 'friday'] },
    profile: { weight: 75, height: 175, age: 25, gender: 'male', goal: 'cut', activity: 'moderate' },
    food: defaultFood(),
    custom: defaultCustom(),
    lowImpact: false,
    reminder: null,
    completions: [],
    sets: {},
    measurements: [],
    water: {},
    meals: {},
  };
}

const read = (key: string): any => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
};

/** Zet gegevens uit versie 1 (losse sleutels) om, zodat niemand zijn voortgang verliest. */
export function migrateV1(today = new Date()): AppState | undefined {
  if (localStorage.getItem('hasSetupComplete') !== 'true') return undefined;
  const state: AppState = { ...defaultState(today), lang: 'nl' };
  const prefs = read('trainingPreferences');
  const oldDays: DayKey[] = prefs?.trainingDays ?? state.plan.trainingDays;
  if (prefs) {
    state.plan = {
      startDate: toDateKey(new Date(prefs.startDate)),
      totalWeeks: prefs.totalWeeks,
      trainingDays: sortDays(oldDays),
    };
  }
  const profile = read('userProfile');
  if (profile) {
    const { activityLevel, ...rest } = profile;
    state.profile = { ...state.profile, ...rest, activity: activityLevel ?? 'moderate' };
  }
  state.completions = (read('completedWorkouts') ?? [])
    .filter((c: any) => oldDays[c.dayIndex])
    .map((c: any): Completion => ({ week: c.weekNumber, day: oldDays[c.dayIndex], date: toDateKey(new Date(c.date)) }));
  state.food = { ...state.food, moments: 5, showKcal: true };
  const old = read('measurements');
  if (old) {
    const pick = (moment: 'start' | 'current', date: string): Measurement => ({
      date,
      weight: Number(old.weight?.[moment]) || undefined,
      waist: Number(old.waist?.[moment]) || undefined,
      chest: Number(old.chest?.[moment]) || undefined,
    });
    state.measurements = [pick('start', state.plan.startDate), pick('current', toDateKey(today))].filter(
      (m, i, all) => (m.weight || m.waist || m.chest) && (i === 0 || m.date !== all[0].date),
    );
  }
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('water_')) state.water[toDateKey(new Date(key.slice(6)))] = Number(localStorage.getItem(key)) || 0;
  }
  const theme = localStorage.getItem('theme');
  if (theme === 'light' || theme === 'dark') state.theme = theme;
  state.setupDone = true;
  return state;
}

const knownFoods = (list: unknown): FoodId[] => (Array.isArray(list) ? list.filter((id) => Object.hasOwn(foods, id)) : []);

/** Een onbekende of beschadigde voorkeur mag de app niet laten vastlopen. */
function cleanFood(food: FoodPrefs): FoodPrefs {
  const avoid = [...ALLERGENS.map((a) => a.key), 'lactose' as const];
  return {
    ...food,
    diet: DIETS.some((d) => d.key === food.diet) ? food.diet : 'alles',
    avoid: Array.isArray(food.avoid) ? avoid.filter((a) => food.avoid.includes(a)) : [],
    dislikes: knownFoods(food.dislikes),
    moments: [3, 4, 5].includes(food.moments) ? food.moments : 4,
    swaps: food.swaps ?? {},
  };
}

/** Controleert een geïmporteerd of opgeslagen bestand voordat de app ermee werkt. */
export function parseState(value: any): AppState | undefined {
  if (!value || value.version !== 2) return undefined;
  const base = defaultState();
  const okPlan =
    /^\d{4}-\d{2}-\d{2}$/.test(value.plan?.startDate) &&
    Number.isInteger(value.plan.totalWeeks) &&
    value.plan.totalWeeks >= 4 &&
    value.plan.totalWeeks <= 24 &&
    Array.isArray(value.plan.trainingDays) &&
    sortDays(value.plan.trainingDays).length > 0;
  if (!okPlan || !Array.isArray(value.completions) || !Array.isArray(value.measurements)) return undefined;
  return {
    ...base,
    ...value,
    // Wie de app al gebruikte voor er een taalkeuze was, houdt het Nederlands.
    lang: isLang(value.lang) ? value.lang : 'nl',
    plan: { ...value.plan, trainingDays: sortDays(value.plan.trainingDays) },
    profile: { ...base.profile, ...value.profile },
    // Wie de app al gebruikte, houdt vijf eetmomenten en ziet zijn calorieën nog.
    food: value.food ? cleanFood({ ...base.food, ...value.food }) : { ...base.food, moments: 5, showKcal: true },
    custom: { ...base.custom, ...value.custom, favorites: knownFoods(value.custom?.favorites) },
    sets: value.sets ?? {},
    water: value.water ?? {},
    meals: value.meals ?? {},
  };
}

export function loadState(): AppState {
  try {
    return parseState(read(KEY)) ?? migrateV1() ?? defaultState();
  } catch {
    return defaultState();
  }
}

export function saveState(state: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Opslag kan geblokkeerd of vol zijn; de app blijft dan werken tot je ze sluit.
  }
}

/** Voorbeeld: week 5 van 12, met twee gemiste trainingen. */
export function demoState(today = new Date(), theme: AppState['theme'] = 'light', lang: AppState['lang'] = 'nl'): AppState {
  const start = addDays(mondayOf(today), -26);
  const state = defaultState(today);
  state.setupDone = true;
  state.demo = true;
  state.theme = theme;
  state.lang = lang;
  state.plan = { startDate: toDateKey(start), totalWeeks: 12, trainingDays: ['monday', 'tuesday', 'thursday', 'saturday'] };
  state.profile = { weight: 77, height: 180, age: 24, gender: 'male', goal: 'cut', activity: 'moderate' };
  const todayKey = toDateKey(today);
  sessions(state.plan)
    .filter((s) => toDateKey(s.date) < todayKey)
    .forEach((s, i) => {
      if (i === 3 || i === 8) return;
      state.completions.push({ week: s.week, day: s.day, date: toDateKey(s.date) });
      state.sets[workoutId(s.week, s.day)] = exercisesFor(s.day, s.week, 12).map((e) => e.sets);
    });
  const weights = [80.2, 79.6, 79.1, 78.3, 77.0];
  state.measurements = weights.map((weight, i) => ({
    date: toDateKey(i === 0 ? start : dateOf(state.plan, i + 1, 'monday')),
    weight,
    waist: [90, 89.5, 89, 88, 87][i],
    chest: [98, 98, 98.5, 99, 99][i],
  }));
  state.food = { ...state.food, avoid: ['lactose', 'noten'], dislikes: ['champignons'], showKcal: true };
  state.custom = { ...state.custom, on: true, favorites: ['kip', 'pasta', 'zoeteAardappel'] };
  state.water[todayKey] = 3;
  state.meals[todayKey] = ['breakfast'];
  return state;
}
