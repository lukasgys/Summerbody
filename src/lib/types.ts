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
  /** De oefening uit het schema, als iemand haar gewisseld heeft. */
  original?: string;
  /** Een oefening van je level: het aantal volgt je eigen vorige keer. */
  fixed?: boolean;
}

/** Welke training het is. Elke training heet naar de dag waarop ze in het volledige schema staat. */
export type Kind = DayKey;

/** De vier bewegingen waarin je een level hebt. */
export type Line = 'push' | 'pull' | 'legs' | 'core';
export type Rung = 1 | 2 | 3 | 4 | 5;
export type Rungs = Record<Line, Rung>;
export interface Ladder {
  /** Op welk level je nu traint, en het hoogste dat je al haalde. */
  now: Rungs;
  top: Rungs;
  /** Welke workout je het laatst een level hoger bracht, en je hoogste level daarvoor. */
  by: Partial<Record<Line, { id: string; top: Rung }>>;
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
  seed: number;
}

/** De boodschappenlijst. Wie nog niet koos of hij er een wil, heeft bij on niets staan. */
export interface Shopping {
  on: boolean | null;
  persons: number;
  /** De dagen van de lijst (JJJJ-MM-DD). Leeg betekent: de komende week. */
  days: string[];
  /** Wat al in huis of in de mand is. */
  have: FoodId[];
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

/** Hoeveel minuten iemand per training wil. Nul betekent: het volledige schema. */
export type Minutes = 0 | 10 | 15 | 20 | 30;

export interface Plan {
  /** Dag waarop het programma begon, als JJJJ-MM-DD. */
  startDate: string;
  totalWeeks: number;
  trainingDays: DayKey[];
  /** Wie de app al gebruikte voor je dit kon kiezen, heeft hier niets staan en houdt het volledige schema. */
  minutes?: Minutes;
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
  /** De korte versie van vijf minuten. */
  short?: boolean;
}

/** Wat iemand echt deed in een training. */
export interface LogEntry {
  /** Dag van de laatste set, als JJJJ-MM-DD. */
  date: string;
  /** Hoelang de training duurde, in seconden. */
  time: number;
  /** Herhalingen per set, of seconden bij oefeningen op tijd. Nul betekent: niet ingevuld. */
  sets: Record<string, number[]>;
}

export interface Measurement {
  date: string;
  weight?: number;
  waist?: number;
  chest?: number;
}

/** Hoe een voorbije dag meetelt voor je reeks. */
export type DayMark = 'done' | 'rest' | 'freeze' | 'pause' | 'missed';

/** Een uitdaging die je deed, met de maandag van die week. */
export interface Attempt {
  week: string;
  id: ChallengeId;
  count: number;
}
export type ChallengeId = 'squats' | 'pushups' | 'plank' | 'climbers';

/** Reeks en credits. */
export interface Game {
  /** Voorbije dagen (JJJJ-MM-DD). Vandaag staat er nog niet bij. */
  days: Record<string, DayMark>;
  /** Freezes op voorraad. */
  freezes: number;
  /** Verdiende credits per workout. */
  earned: Record<string, number>;
  /** Credits uit eerdere programma's. */
  carried: number;
  spent: number;
  /** Eerste en laatste dag van een pauze wegens ziekte. */
  sick: { from: string; to: string } | null;
  /** Trainingen en volle weken uit eerdere programma's, voor de trofeeën. */
  past: { trainings: number; weeks: number };
}

export type Theme = 'light' | 'dark';

export interface AppState {
  version: 2;
  setupDone: boolean;
  demo: boolean;
  /** Weekmenu en boodschappenlijst. Staat uit tot iemand het zelf aanzet. */
  nutrition: boolean;
  /** Of iemand gewicht, lengte, leeftijd en doel invulde. Dat mag je overslaan. */
  about: boolean;
  theme: Theme;
  lang: Lang;
  plan: Plan;
  profile: Profile;
  food: FoodPrefs;
  custom: CustomPlan;
  shopping: Shopping;
  /** Oefeningen zonder springen. */
  lowImpact: boolean;
  /** Uur van de herinnering op trainingsdagen (UU:MM), alleen in de Android-app. */
  reminder: string | null;
  /** Ook 's avonds, als de training van vandaag nog niet gedaan is. */
  evening: boolean;
  /** Klanken en trillen tijdens het trainen. */
  sound: boolean;
  /** Hardop meetellen bij samen trainen. */
  voice: boolean;
  /** Samen trainen op een trager tempo. */
  slow: boolean;
  completions: Completion[];
  /** Niveau per training bij de start van het programma. */
  levels: Partial<Record<Kind, number>>;
  /** Afgevinkte sets per workout: "week-dag-training" -> aantal sets per oefening. */
  sets: Record<string, number[]>;
  /** Wat iemand deed, per workout. Dit blijft bewaard als een nieuw programma begint. */
  log: Record<string, LogEntry>;
  /** Gewisselde oefeningen per workout: van naam naar nieuwe naam. */
  swaps: Record<string, Record<string, string>>;
  /** Workouts waarvoor iemand de korte versie koos. */
  short: string[];
  /** De tijd per workout: gekozen voor één keer, of vastgelegd zodra iemand begint. */
  time: Record<string, Minutes>;
  ladder: Ladder;
  /** Je levels op het moment dat je aan een workout begon. */
  rungs: Record<string, Rungs>;
  /** Je beste poging per week. */
  challenges: Attempt[];
  game: Game;
  measurements: Measurement[];
  /** Glazen water per dag (JJJJ-MM-DD). */
  water: Record<string, number>;
  /** Gegeten maaltijden per dag (JJJJ-MM-DD). */
  meals: Record<string, MealSlot[]>;
}
