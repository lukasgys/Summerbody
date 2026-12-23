import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setLang, t } from './i18n';
import { DAYS, schedule, toDateKey, workoutId } from './lib/program';
import { WATER_GOAL } from './lib/nutrition';
import { levelOf, trainingOf } from './lib/level';
import { pastOf } from './lib/trophies';
import { buyFreeze, carryGame, creditsFor, rescueStreak, setSick, settle } from './lib/streak';
import { addAttempt } from './lib/challenge';
import { chooseRung, settleLadder } from './lib/climb';
import { setSound } from './lib/sound';
import { archive, MAX_GAP } from './lib/log';
import { syncBars, syncReminders } from './lib/native';
import { remindersOf } from './lib/reminders';
import { defaultState, demoState, loadState, saveState } from './lib/storage';
import type { AppState, Attempt, DayKey, Feel, Kind, Line, MealSlot, Measurement, Minutes, Rung } from './lib/types';

interface Store {
  state: AppState;
  today: Date;
  todayKey: string;
  update: (patch: Partial<AppState>) => void;
  /** Bij een nieuwe set: hoeveel je er deed, en hoeveel seconden er sinds de vorige set voorbijgingen. */
  setSets: (week: number, day: DayKey, exercise: number, done: number, kind?: Kind, reps?: number, seconds?: number) => void;
  swapExercise: (week: number, day: DayKey, exercise: number, name: string, kind?: Kind) => void;
  toggleWorkout: (week: number, day: DayKey, kind?: Kind) => void;
  /** Kies de korte versie van vijf minuten, of toch de hele training. */
  setShort: (week: number, day: DayKey, on: boolean) => void;
  /** Hoeveel minuten: voor één training, of voortaan voor alles waar je nog niet aan begon. */
  setTime: (week: number, day: DayKey, minutes: Minutes, always: boolean, kind?: Kind) => void;
  setFeel: (week: number, day: DayKey, feel: Feel) => void;
  moveWorkout: (week: number, day: DayKey, to: DayKey) => void;
  setRung: (line: Line, rung: Rung) => void;
  addAttempt: (attempt: Attempt) => void;
  setWater: (glasses: number) => void;
  toggleMeal: (slot: MealSlot) => void;
  addMeasurement: (m: Measurement) => void;
  buyFreeze: () => void;
  rescueStreak: () => void;
  setSick: (on: boolean) => void;
  newProgram: () => void;
  startDemo: () => void;
  reset: () => void;
}

const row0 = (row: number[] | undefined, i: number) => row?.[i] ?? 0;

const Context = createContext<Store | null>(null);

/** Springt om middernacht naar de volgende dag, ook als de app open blijft staan. */
function useToday() {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const check = () => setToday((old) => (toDateKey(old) === toDateKey(new Date()) ? old : new Date()));
    const id = setInterval(check, 30_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return today;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  // Meteen uit de opslag lezen: anders ziet een terugkerende gebruiker eerst de setup.
  const [saved, setState] = useState<AppState>(loadState);
  const today = useToday();
  // Voorbije dagen en ingehaalde trainingen meteen bijschrijven, zodat de reeks altijd klopt.
  const state = useMemo(() => settle(saved, today), [saved, today]);
  if (state !== saved) setState(state);
  // Voor het tekenen, zodat elk onderdeel meteen de juiste taal gebruikt.
  setLang(state.lang);
  setSound(state.sound);
  const todayKey = toDateKey(today);

  useEffect(() => saveState(state), [state]);
  const { reminder, evening, plan, completions, setupDone, demo } = state;
  useEffect(() => {
    syncReminders(remindersOf(state, new Date()));
  }, [reminder, evening, plan, completions, state.game.sick, setupDone, demo, today, state.lang]);
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    syncBars(state.theme);
  }, [state.theme]);

  useEffect(() => {
    document.documentElement.lang = state.lang;
    document.title = t('Summer Body: thuis trainen met een plan');
  }, [state.lang]);

  const store = useMemo<Store>(
    () => ({
      state,
      today,
      todayKey,
      update: (patch) => setState((s) => ({ ...s, ...patch })),
      setSets: (week, day, exercise, done, asked, reps = 0, seconds = 0) =>
        setState((s) => {
          const { id, kind, level, exercises, short, minutes, rungs } = trainingOf(s, week, day, asked);
          const found = s.completions.find((c) => c.week === week && c.day === day);
          const row = exercises.map((_, i) => (i === exercise ? done : (s.sets[id]?.[i] ?? 0)));
          const complete = exercises.every((e, i) => row[i] >= e.sets);
          const others = s.completions.filter((c) => c !== found);
          // Wie na de korte versie verdergaat, houdt wat al gedaan was.
          const keep = found?.short && !short ? found : undefined;
          const earned = Math.max(creditsFor(exercises, row, complete && !short), keep ? (s.game.earned[id] ?? 0) : 0);
          const { name } = exercises[exercise];
          const old = s.log[id] ?? { date: todayKey, time: 0, sets: {} };
          const before = old.sets[name] ?? [];
          // Een set die je weer opent, verliest haar aantal.
          const counts = Array.from({ length: done }, (_, i) => (i === done - 1 && done > row0(s.sets[id], exercise) ? reps : (before[i] ?? 0)));
          const entry = { date: todayKey, time: old.time + Math.min(MAX_GAP, seconds), sets: { ...old.sets, [name]: counts } };
          return {
            ...s,
            log: { ...s.log, [id]: entry },
            ladder: settleLadder(s.ladder, id, rungs, entry),
            rungs: { ...s.rungs, [id]: rungs },
            sets: { ...s.sets, [id]: row },
            time: { ...s.time, [id]: minutes },
            game: { ...s.game, earned: { ...s.game.earned, [id]: earned } },
            completions: complete ? [...others, found && !keep ? found : { week, day, date: keep?.date ?? todayKey, kind, level, ...(short && { short }) }] : keep ? s.completions : others,
          };
        }),
      toggleWorkout: (week, day, asked) =>
        setState((s) => {
          const { id, kind, level, completion, minutes, rungs } = trainingOf(s, week, day, asked);
          const others = s.completions.filter((c) => c.week !== week || c.day !== day);
          const { [id]: _earned, ...earned } = s.game.earned;
          const short = s.short.filter((x) => x !== id);
          // Alles aanvinken betekent de hele training, ook als de korte versie gekozen was.
          const { exercises } = trainingOf({ ...s, short }, week, day, asked);
          const { [id]: _, ...rest } = s.sets;
          const { [id]: _log, ...log } = s.log;
          return completion
            ? { ...s, sets: rest, log, ladder: settleLadder(s.ladder, id, rungs, undefined), rungs: Object.fromEntries(Object.entries(s.rungs).filter(([x]) => x !== id)), short, game: { ...s.game, earned }, completions: others }
            : {
                ...s,
                sets: { ...s.sets, [id]: exercises.map((e) => e.sets) },
                time: { ...s.time, [id]: minutes },
                rungs: { ...s.rungs, [id]: rungs },
                short,
                game: { ...s.game, earned: { ...earned, [id]: creditsFor(exercises, exercises.map((e) => e.sets), true) } },
                completions: [...others, { week, day, date: todayKey, kind, level }],
              };
        }),
      swapExercise: (week, day, exercise, name, asked) =>
        setState((s) => {
          const { id, exercises } = trainingOf(s, week, day, asked);
          const from = exercises[exercise].original ?? exercises[exercise].name;
          const { [from]: _, ...rest } = s.swaps[id] ?? {};
          return { ...s, swaps: { ...s.swaps, [id]: name === from ? rest : { ...rest, [from]: name } } };
        }),
      setShort: (week, day, on) =>
        setState((s) => {
          const { id } = trainingOf(s, week, day);
          const others = s.short.filter((x) => x !== id);
          return { ...s, short: on ? [...others, id] : others };
        }),
      setTime: (week, day, minutes, always, asked) =>
        setState((s) => {
          const { id } = trainingOf(s, week, day, asked);
          const { [id]: _, ...time } = s.time;
          return {
            ...s,
            short: s.short.filter((x) => x !== id),
            time: always ? time : { ...time, [id]: minutes },
            plan: always ? { ...s.plan, minutes } : s.plan,
          };
        }),
      setFeel: (week, day, feel) =>
        setState((s) => ({ ...s, completions: s.completions.map((c) => (c.week === week && c.day === day ? { ...c, feel } : c)) })),
      moveWorkout: (week, day, to) =>
        setState((s) => {
          const moves = s.plan.moves ?? [];
          // Een training die al verplaatst was, onthoudt haar oorspronkelijke dag.
          const old = moves.find((m) => m.week === week && m.to === day);
          const from = old?.from ?? day;
          const others = moves.filter((m) => m !== old);
          const { kind } = schedule(s.plan, week)[day];
          const was = workoutId(week, day, kind), next = workoutId(week, to, kind);
          const carry = <T,>({ [was]: value, ...rest }: Record<string, T>): Record<string, T> => (value === undefined ? rest : { ...rest, [next]: value });
          return {
            ...s,
            plan: { ...s.plan, moves: from === to ? others : [...others, { week, from, to }] },
            sets: carry(s.sets),
            log: carry(s.log),
            swaps: carry(s.swaps),
            time: carry(s.time),
            rungs: carry(s.rungs),
            ladder: { ...s.ladder, by: Object.fromEntries(Object.entries(s.ladder.by).map(([line, x]) => [line, x.id === was ? { ...x, id: next } : x])) },
            short: s.short.map((x) => (x === was ? next : x)),
            game: { ...s.game, earned: carry(s.game.earned) },
          };
        }),
      setRung: (line, rung) => setState((s) => ({ ...s, ladder: chooseRung(s.ladder, line, rung) })),
      addAttempt: (attempt) => setState((s) => ({ ...s, challenges: addAttempt(s.challenges, attempt) })),
      setWater: (glasses) => setState((s) => ({ ...s, water: { ...s.water, [todayKey]: Math.min(WATER_GOAL, Math.max(0, glasses)) } })),
      toggleMeal: (slot) =>
        setState((s) => {
          const eaten = s.meals[todayKey] ?? [];
          const next = eaten.includes(slot) ? eaten.filter((m) => m !== slot) : [...eaten, slot];
          return { ...s, meals: { ...s.meals, [todayKey]: next } };
        }),
      addMeasurement: (m) =>
        setState((s) => ({
          ...s,
          measurements: [...s.measurements.filter((x) => x.date !== m.date), m].sort((a, b) => a.date.localeCompare(b.date)),
          profile: m.weight ? { ...s.profile, weight: m.weight } : s.profile,
        })),
      buyFreeze: () => setState(buyFreeze),
      rescueStreak: () => setState((s) => rescueStreak(s, today)),
      setSick: (on) => setState((s) => setSick(s, today, on)),
      newProgram: () =>
        setState((s) => ({
          ...s,
          plan: { ...s.plan, startDate: todayKey, moves: [] },
          levels: Object.fromEntries(DAYS.map((d): [Kind, number] => [d.key, levelOf(s, d.key)])),
          completions: [], sets: {}, swaps: {}, short: [], time: {}, rungs: {}, ladder: { ...s.ladder, by: {} }, log: archive(s.log, s.plan.startDate), game: { ...carryGame(s.game), past: pastOf(s) },
        })),
      startDemo: () => setState((s) => demoState(new Date(), s.theme, s.lang)),
      reset: () => setState((s) => ({ ...defaultState(), theme: s.theme, lang: s.lang })),
    }),
    [state, today, todayKey],
  );

  return <Context.Provider value={store}>{children}</Context.Provider>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error('useStore hoort binnen StoreProvider');
  return store;
}
