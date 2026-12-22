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

export interface Meal {
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  items: string[];
}

export type MealSlot = 'breakfast' | 'snack1' | 'lunch' | 'snack2' | 'dinner';
export type DayMenu = Record<MealSlot, Meal>;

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
  plan: Plan;
  profile: Profile;
  completions: Completion[];
  /** Afgevinkte sets per workout: "week-dag" -> aantal sets per oefening. */
  sets: Record<string, number[]>;
  measurements: Measurement[];
  /** Glazen water per dag (JJJJ-MM-DD). */
  water: Record<string, number>;
  /** Gegeten maaltijden per dag (JJJJ-MM-DD). */
  meals: Record<string, MealSlot[]>;
}
