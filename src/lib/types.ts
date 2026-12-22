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

/** Welke training het is. Elke training heet naar de dag waarop ze in het volledige schema staat. */
export type Kind = DayKey;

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
  /** Favoriete gerechten, met de maandag van de week waarin ze gekozen zijn. */
  liked: Record<string, string>;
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
  /** Trainingen die voor één week naar een andere dag gaan. */
  moves?: { week: number; from: DayKey; to: DayKey }[];
}

/** Hoe zwaar een training aanvoelde. */
export type Feel = 'easy' | 'good' | 'hard';

export interface Completion {
  week: number;
  day: DayKey;
  /** Dag waarop de workout is afgerond, als JJJJ-MM-DD. */
  date: string;
  kind: Kind;
  /** Het niveau waarop getraind is; 0 is het gewone schema. */
  level?: number;
  feel?: Feel;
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
  /** Niveau per training bij de start van het programma. */
  levels: Partial<Record<Kind, number>>;
  /** Afgevinkte sets per workout: "week-dag-training" -> aantal sets per oefening. */
  sets: Record<string, number[]>;
  measurements: Measurement[];
  /** Glazen water per dag (JJJJ-MM-DD). */
  water: Record<string, number>;
  /** Gegeten maaltijden per dag (JJJJ-MM-DD). */
  meals: Record<string, MealSlot[]>;
}
