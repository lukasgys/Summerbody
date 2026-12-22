import { useMemo } from 'react';
import { useStore } from '../store';
import { plate, portionFactor, weekMenu, type Plate } from './meals';
import { dailyTarget } from './nutrition';
import { mondayOf, toDateKey } from './program';
import type { DayKey, MealSlot } from './types';

/** Het menu van een dag, met porties op maat. */
export function useMenu(day: DayKey) {
  const { state, today, plus } = useStore();
  const { food, custom, profile } = state;
  const monday = toDateKey(mondayOf(today));
  const target = useMemo(() => dailyTarget(profile), [profile]);
  const week = useMemo(() => weekMenu(food, custom, plus, monday), [food, custom, plus, monday, state.lang]);
  const plates = useMemo(() => {
    const factor = portionFactor(week[day], target.kcal);
    return Object.fromEntries(
      Object.entries(week[day]).map(([slot, dish]) => [slot, plate(dish, factor)]),
    ) as Partial<Record<MealSlot, Plate>>;
  }, [week, day, target]);
  return { target, week, plates, monday, isCustom: plus && custom.on };
}
