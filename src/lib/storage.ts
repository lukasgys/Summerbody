import { addDays, dateOf, DAYS, exercisesFor, mondayOf, sessions, sortDays, toDateKey, workoutId } from './program';
import { recipes } from '../data/recipes';
import { LIBRARY } from '../data/variants';
import { NORMAL } from '../data/ladder';
import { challengeOf, cleanChallenges } from './challenge';
import { cleanLadder, cleanRungs, startLadder } from './climb';
import { trainingOf, levelOf } from './level';
import { isMinutes } from './time';
import { emptyGame, FREEZE_PRICE, MAX_FREEZES, startGame } from './streak';
import { isCounted, targetOf } from './log';
import { deviceLang, isLang } from '../i18n';
import { ALLERGENS, foods, type FoodId } from '../data/foods';
import { defaultCustom, defaultFood, DIETS } from './meals';
import type { AppState, Completion, DayKey, DayMark, FoodPrefs, Game, LogEntry, Measurement, Shopping } from './types';

const KEY = 'summerbody';

export function defaultState(today = new Date()): AppState {
  return {
    version: 2,
    setupDone: false,
    demo: false,
    nutrition: false,
    about: false,
    lang: deviceLang(),
    theme: typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    plan: { startDate: toDateKey(today), totalWeeks: 12, trainingDays: ['tuesday', 'wednesday', 'thursday', 'friday'], minutes: 30 },
    profile: { weight: 75, height: 175, age: 25, gender: 'male', goal: 'cut', activity: 'moderate' },
    food: defaultFood(),
    custom: defaultCustom(),
    shopping: { on: null, persons: 1, days: [], have: [] },
    lowImpact: false,
    levels: {},
    reminder: null,
    evening: true,
    sound: true,
    voice: true,
    slow: false,
    completions: [],
    sets: {},
    log: {},
    swaps: {},
    short: [],
    time: {},
    ladder: startLadder(NORMAL),
    rungs: {},
    challenges: [],
    game: emptyGame(),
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
  const state: AppState = { ...defaultState(today), lang: 'nl', nutrition: true, about: true };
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
    .map((c: any): Completion => ({ week: c.weekNumber, day: oldDays[c.dayIndex], date: toDateKey(new Date(c.date)), kind: oldDays[c.dayIndex] }));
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
    liked: Object.fromEntries(Object.entries(food.liked ?? {}).filter(([id, date]) => typeof date === 'string' && recipes.some((r) => r.id === id))),
  };
}

const isDay = (value: unknown): value is DayKey => DAYS.some((d) => d.key === value);

/** Tot versie 3.1 hing elke training vast aan haar weekdag. Afgeronde trainingen houden dus die inhoud. */
function cleanTraining(value: any) {
  return {
    completions: value.completions
      .filter((c: any) => isDay(c?.day))
      .map((c: any): Completion => ({ ...c, kind: isDay(c.kind) ? c.kind : c.day, level: Number.isInteger(c.level) ? c.level : undefined })),
    sets: Object.fromEntries(Object.entries(value.sets ?? {}).map(([id, row]) => [id.split('-').length === 2 ? `${id}-${id.split('-')[1]}` : id, row])) as AppState['sets'],
    levels: Object.fromEntries(Object.entries(value.levels ?? {}).filter(([kind, level]) => isDay(kind) && Number.isInteger(level))) as AppState['levels'],
  };
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const count = (n: unknown) => (typeof n === 'number' && n > 0 && n < 10_000 ? Math.round(n) : 0);

/** Het logboek en de gewisselde oefeningen, zonder wat de app niet kent. */
function cleanLog(value: any): Pick<AppState, 'log' | 'swaps'> {
  const known = (name: string) => Object.hasOwn(LIBRARY, name);
  const log = Object.entries(isObject(value.log) ? value.log : {}).flatMap(([id, entry]): [string, LogEntry][] => {
    if (!isObject(entry) || !/^\d{4}-\d{2}-\d{2}$/.test(String(entry.date)) || !isObject(entry.sets)) return [];
    const sets = Object.entries(entry.sets).filter(([name, row]) => known(name) && Array.isArray(row)).map(([name, row]) => [name, (row as unknown[]).slice(0, 20).map(count)]);
    return [[id, { date: String(entry.date), time: count(entry.time), sets: Object.fromEntries(sets) }]];
  });
  const swaps = Object.entries(isObject(value.swaps) ? value.swaps : {}).filter(([, list]) => isObject(list))
    .map(([id, list]) => [id, Object.fromEntries(Object.entries(list as object).filter(([from, to]) => known(from) && typeof to === 'string' && known(to)))]);
  return { log: Object.fromEntries(log), swaps: Object.fromEntries(swaps) };
}

const MARKS: DayMark[] = ['done', 'rest', 'freeze', 'pause', 'missed'];
const isDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const amount = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

/** Tot versie 4 stond het aantal personen bij het eigen voedingsschema. */
function cleanShopping(value: any): Shopping {
  const own = isObject(value.shopping) ? value.shopping : {};
  const persons = amount(own.persons ?? value.custom?.persons);
  return {
    on: typeof own.on === 'boolean' ? own.on : null,
    persons: Math.min(8, Math.max(1, persons)),
    days: Array.isArray(own.days) ? own.days.filter(isDate).sort() : [],
    have: knownFoods(own.have),
  };
}

/** Reeks, credits en trofeeën, zonder wat de app niet kent. */
function cleanGame(value: Record<string, any>): Game {
  return {
    days: Object.fromEntries(Object.entries(isObject(value.days) ? value.days : {}).filter(([key, mark]) => isDate(key) && MARKS.includes(mark as DayMark))) as Game['days'],
    freezes: Math.min(MAX_FREEZES, amount(value.freezes)),
    earned: Object.fromEntries(Object.entries(isObject(value.earned) ? value.earned : {}).map(([id, n]) => [id, amount(n)])),
    carried: amount(value.carried),
    spent: amount(value.spent),
    sick: isDate(value.sick?.from) && isDate(value.sick?.to) ? { from: value.sick.from, to: value.sick.to } : null,
    past: { trainings: amount(value.past?.trainings), weeks: amount(value.past?.weeks) },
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
  const state: AppState = {
    ...base,
    ...value,
    // Wie de app al gebruikte voor er een taalkeuze was, houdt het Nederlands.
    lang: isLang(value.lang) ? value.lang : 'nl',
    // Tot versie 5.2 hoorde voeding er altijd bij. Wie die gebruikte, houdt zijn menu.
    nutrition: typeof value.nutrition === 'boolean' ? value.nutrition : value.setupDone === true,
    about: typeof value.about === 'boolean' ? value.about : value.setupDone === true,
    plan: {
      ...value.plan,
      trainingDays: sortDays(value.plan.trainingDays),
      minutes: isMinutes(value.plan.minutes) ? value.plan.minutes : 0,
      moves: Array.isArray(value.plan.moves) ? value.plan.moves.filter((m: any) => isDay(m?.from) && isDay(m?.to)) : [],
    },
    profile: { ...base.profile, ...value.profile },
    // Wie de app al gebruikte, houdt vijf eetmomenten en ziet zijn calorieën nog.
    food: value.food ? cleanFood({ ...base.food, ...value.food }) : { ...base.food, moments: 5, showKcal: true },
    custom: { ...base.custom, ...value.custom, favorites: knownFoods(value.custom?.favorites) },
    ...cleanTraining(value),
    ...cleanLog(value),
    water: value.water ?? {},
    meals: value.meals ?? {},
    evening: value.evening !== false,
    sound: value.sound !== false,
    voice: value.voice !== false,
    slow: value.slow === true,
    shopping: cleanShopping(value),
    short: Array.isArray(value.short) ? value.short.filter((id: unknown) => typeof id === 'string') : [],
    time: Object.fromEntries(Object.entries(value.time ?? {}).filter(([, minutes]) => isMinutes(minutes))) as AppState['time'],
    ladder: cleanLadder(value.ladder),
    rungs: Object.fromEntries(Object.entries(isObject(value.rungs) ? value.rungs : {}).map(([id, rungs]) => [id, cleanRungs(rungs)])),
    challenges: cleanChallenges(value.challenges),
    game: isObject(value.game) ? cleanGame(value.game) : base.game,
  };
  // Wie de app al gebruikte voor er een reeks was, begint met wat al gedaan is.
  return isObject(value.game) || !state.setupDone ? state : startGame(state, new Date());
}

const fromV1 = () => {
  const old = migrateV1();
  return old && startGame(old, new Date());
};

export function loadState(): AppState {
  try {
    return parseState(read(KEY)) ?? fromV1() ?? defaultState();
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
  state.about = true;
  state.theme = theme;
  state.lang = lang;
  state.plan = { startDate: toDateKey(start), totalWeeks: 12, trainingDays: ['monday', 'tuesday', 'thursday', 'saturday'] };
  state.profile = { weight: 77, height: 180, age: 24, gender: 'male', goal: 'cut', activity: 'moderate' };
  state.levels = { monday: -3, tuesday: -2, thursday: -2, friday: -2 };
  const todayKey = toDateKey(today);
  sessions(state.plan)
    .filter((s) => toDateKey(s.date) < todayKey)
    .forEach((s, i) => {
      if (i === 3 || i === 8) return;
      const { id, exercises } = trainingOf(state, s.week, s.day);
      // De eerste set gaat wat beter, bij de laatste zijn de armen moe.
      const reached = (reps: string, n: number, all: number) => (/sec/.test(reps) ? targetOf(reps) : targetOf(reps) + (n === 0 ? 2 : n === all - 1 ? -2 : 0));
      state.log[id] = {
        date: toDateKey(s.date), time: (29 + ((i * 3) % 8)) * 60,
        sets: Object.fromEntries(exercises.filter((e) => isCounted(e.reps)).map((e) => [e.name, Array.from({ length: e.sets }, (_, n) => reached(e.reps, n, e.sets))])),
      };
      state.completions.push({ week: s.week, day: s.day, date: toDateKey(s.date), kind: s.kind, level: levelOf(state, s.kind), feel: s.week % 2 ? 'easy' : 'good' });
      state.sets[workoutId(s.week, s.day, s.kind)] = exercisesFor(s.kind, s.week, 12).map((e) => e.sets);
    });
  const weights = [80.2, 79.6, 79.1, 78.3, 77.0];
  state.measurements = weights.map((weight, i) => ({
    date: toDateKey(i === 0 ? start : dateOf(state.plan, i + 1, 'monday')),
    weight,
    waist: [90, 89.5, 89, 88, 87][i],
    chest: [98, 98, 98.5, 99, 99][i],
  }));
  state.food = { ...state.food, avoid: ['lactose', 'noten'], dislikes: ['champignons'], showKcal: true, liked: { 'kip-rijst': toDateKey(start) } };
  state.custom = { ...state.custom, on: true, favorites: ['kip', 'pasta', 'zoeteAardappel'] };
  state.shopping = { ...state.shopping, on: true, persons: 2 };
  state.ladder = startLadder({ push: 3, pull: 2, legs: 3, core: 2 });
  // De vorige weken van deze uitdaging.
  const { challenge, weeks, week } = challengeOf(state, today);
  state.challenges = weeks.filter((w) => w.week < week).map((w, i) => ({ week: w.week, id: challenge.id, count: (challenge.seconds ? 28 : 65) + i * 4 }));
  state.water[todayKey] = 3;
  state.meals[todayKey] = ['breakfast'];
  const started = startGame(state, today);
  return { ...started, game: { ...started.game, freezes: 1, spent: FREEZE_PRICE } };
}
