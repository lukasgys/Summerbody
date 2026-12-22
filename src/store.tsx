import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setLang, t } from './i18n';
import { schedule, toDateKey, workoutId } from './lib/program';
import { trainingOf } from './lib/level';
import { syncBars, syncReminders } from './lib/native';
import { checkPlus, savedPlus, SHOW_CUSTOM } from './lib/plus';
import { defaultState, demoState, loadState, saveState } from './lib/storage';
import type { AppState, DayKey, Feel, Kind, MealSlot, Measurement } from './lib/types';

interface Store {
  state: AppState;
  today: Date;
  todayKey: string;
  /** Heeft deze gebruiker het eigen voedingsschema gekocht? In het voorbeeld staat het open. */
  plus: boolean;
  setPlus: (plus: boolean) => void;
  update: (patch: Partial<AppState>) => void;
  setSets: (week: number, day: DayKey, exercise: number, done: number, kind?: Kind) => void;
  toggleWorkout: (week: number, day: DayKey, kind?: Kind) => void;
  setFeel: (week: number, day: DayKey, feel: Feel) => void;
  moveWorkout: (week: number, day: DayKey, to: DayKey) => void;
  setWater: (glasses: number) => void;
  toggleMeal: (slot: MealSlot) => void;
  addMeasurement: (m: Measurement) => void;
  startDemo: () => void;
  reset: () => void;
}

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
  const [state, setState] = useState<AppState>(loadState);
  // Voor het tekenen, zodat elk onderdeel meteen de juiste taal gebruikt.
  setLang(state.lang);
  const [bought, setPlus] = useState(savedPlus);
  const plus = SHOW_CUSTOM && (bought || state.demo);
  const today = useToday();
  const todayKey = toDateKey(today);

  useEffect(() => saveState(state), [state]);
  useEffect(() => {
    checkPlus().then(setPlus);
  }, []);
  const { reminder, plan, setupDone, demo } = state;
  useEffect(() => {
    syncReminders(setupDone && !demo ? reminder : null, plan, today);
  }, [reminder, plan, setupDone, demo, today, state.lang]);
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
      plus,
      setPlus,
      update: (patch) => setState((s) => ({ ...s, ...patch })),
      setSets: (week, day, exercise, done, asked) =>
        setState((s) => {
          const { id, kind, level, exercises, completion } = trainingOf(s, week, day, asked);
          const row = exercises.map((_, i) => (i === exercise ? done : (s.sets[id]?.[i] ?? 0)));
          const complete = exercises.every((e, i) => row[i] >= e.sets);
          const others = s.completions.filter((c) => c !== completion);
          return {
            ...s,
            sets: { ...s.sets, [id]: row },
            completions: complete ? [...others, completion ?? { week, day, date: todayKey, kind, level }] : others,
          };
        }),
      toggleWorkout: (week, day, asked) =>
        setState((s) => {
          const { id, kind, level, exercises, completion } = trainingOf(s, week, day, asked);
          const { [id]: _, ...rest } = s.sets;
          return completion
            ? { ...s, sets: rest, completions: s.completions.filter((c) => c !== completion) }
            : {
                ...s,
                sets: { ...s.sets, [id]: exercises.map((e) => e.sets) },
                completions: [...s.completions, { week, day, date: todayKey, kind, level }],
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
          const { [workoutId(week, day, kind)]: row, ...sets } = s.sets;
          return {
            ...s,
            plan: { ...s.plan, moves: from === to ? others : [...others, { week, from, to }] },
            sets: row ? { ...sets, [workoutId(week, to, kind)]: row } : sets,
          };
        }),
      setWater: (glasses) => setState((s) => ({ ...s, water: { ...s.water, [todayKey]: Math.max(0, glasses) } })),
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
      startDemo: () => setState((s) => demoState(new Date(), s.theme, s.lang)),
      reset: () => setState((s) => ({ ...defaultState(), theme: s.theme, lang: s.lang })),
    }),
    [state, today, todayKey, plus],
  );

  return <Context.Provider value={store}>{children}</Context.Provider>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error('useStore hoort binnen StoreProvider');
  return store;
}
