import type { Allergen, FoodId } from '../data/foods';
import type { Lang } from '../i18n';

export type DayKey = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  /** Rust tussen sets, in seconden. */
  rest: number;
  tip: string;
}

export interface Workout {
  title: string;
  exercises: Exercise[];
}

export type MealSlot = 'breakfast' | 'snack1' | 'lunch' | 'snack2' | 'dinner';

export type Diet = 'alles' | 'geenVarken' | 'pescotarisch' | 'vegetarisch' | 'veganistisch';
export type Avoid = Allergen | 'lactose';

/** Wat iemand niet mag, niet wil of niet lust. */
export interface FoodPrefs {
  diet: Diet;
  avoid: Avoid[];
  dislikes: FoodId[];
  /** Eetmomenten per dag. */
  moments: 3 | 4 | 5;
  showKcal: boolean;
  /** Zelf gekozen gerechten: "dag-moment" of, bij een eigen schema, "maandag|dag-moment". */
  swaps: Record<string, string>;
}

/** Wensen voor het eigen voedingsschema. */
export interface CustomPlan {
  on: boolean;
  favorites: FoodId[];
  maxMinutes: 15 | 30 | 60;
  cookTwice: boolean;
  sameBreakfast: boolean;
  persons: number;
  seed: number;
}

export type Gender = 'male' | 'female';
export type Goal = 'cut' | 'maintain' | 'bulk';
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';

export interface Profile {
  weight: number;
  height: number;
  age: number;
  gender: Gender;
  goal: Goal;
  activity: Activity;
}

export interface Plan {
  /** Dag waarop het programma begon, als JJJJ-MM-DD. */
  startDate: string;
  totalWeeks: number;
  trainingDays: DayKey[];
}

export interface Completion {
  week: number;
  day: DayKey;
  /** Dag waarop de workout is afgerond, als JJJJ-MM-DD. */
  date: string;
}

export interface Measurement {
  date: string;
  weight?: number;
  waist?: number;
  chest?: number;
}

export type Theme = 'light' | 'dark';

export interface AppState {
  version: 2;
  setupDone: boolean;
  demo: boolean;
  theme: Theme;
  lang: Lang;
  plan: Plan;
  profile: Profile;
  food: FoodPrefs;
  custom: CustomPlan;
  /** Oefeningen zonder springen. */
  lowImpact: boolean;
  /** Uur van de herinnering op trainingsdagen (UU:MM), alleen in de Android-app. */
  reminder: string | null;
  completions: Completion[];
  /** Afgevinkte sets per workout: "week-dag" -> aantal sets per oefening. */
  sets: Record<string, number[]>;
  measurements: Measurement[];
  /** Glazen water per dag (JJJJ-MM-DD). */
  water: Record<string, number>;
  /** Gegeten maaltijden per dag (JJJJ-MM-DD). */
  meals: Record<string, MealSlot[]>;
}
