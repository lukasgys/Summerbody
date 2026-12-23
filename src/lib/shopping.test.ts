import { afterEach, expect, it } from 'vitest';
import { foods, type FoodId } from '../data/foods';
import { PACKS, PANTRY } from '../data/shop';
import { LANGS, setLang } from '../i18n';
import { buyFood } from './foodText';
import { defaultCustom, defaultFood, shoppingList, weekMenu } from './meals';
import { defaultState, parseState } from './storage';

const week = weekMenu({ ...defaultFood(), moments: 5 }, defaultCustom(), '2026-12-21');
afterEach(() => setLang('nl'));

it('rekent om naar wat je in de winkel koopt', () => {
  expect(buyFood('brood', 24 * 35)).toEqual({ text: '1 volkorenbrood', detail: '24 sneden volkorenbrood' });
  expect(buyFood('brood', 40 * 35).text).toBe('2 volkorenbroden');
  expect(buyFood('courgette', 655)).toEqual({ text: '3 courgettes', detail: '655 g' });
  expect(buyFood('kip', 1075).text).toBe('1,1 kg kipfilet');
  expect(buyFood('melk', 955).text).toBe('1 l halfvolle melk');
  expect(buyFood('peer', 225).text).toBe('2 peren');
  setLang('fr');
  expect(buyFood('kip', 480).text).toBe('500 g de filet de poulet');
});
it('laat je nooit merkbaar te weinig kopen', () => {
  for (const id of Object.keys(foods) as FoodId[]) {
    for (const amount of [15, 90, 260, 1240]) {
      const pack = PACKS[id];
      if (pack) expect(parseInt(buyFood(id, amount).text) * pack.size, id).toBeGreaterThanOrEqual(amount - pack.size * 0.1 - 1);
      for (const { key } of LANGS) { setLang(key); expect(buyFood(id, amount).text, id).toMatch(/^[\d,. ]+.*\p{L}/u); }
      setLang('nl');
    }
  }
});
it('laat weg wat vandaag al gegeten is', () => {
  const all = shoppingList([{ menu: week.monday }], 2000).flatMap((g) => g.items);
  const rest = shoppingList([{ menu: week.monday, eaten: ['breakfast', 'snack1', 'snack2', 'lunch'] }], 2000).flatMap((g) => g.items.map((i) => i.food));
  expect(rest.length).toBeLessThan(all.length);
  expect([...rest].sort()).toEqual([...new Set(week.monday.dinner!.ingredients.map((i) => i.food))].sort());
});
it('zet olie en kruiden apart, zonder hoeveelheid', () => {
  const groups = shoppingList(Object.values(week).map((menu) => ({ menu })), 2000);
  const pantry = groups.find((g) => g.pantry)!;
  expect(pantry.items.every((i) => PANTRY.includes(i.food) && !/\d/.test(i.text))).toBe(true);
  expect(groups.filter((g) => !g.pantry).flatMap((g) => g.items).some((i) => PANTRY.includes(i.food))).toBe(false);
});
it('neemt het aantal personen van vroeger over en vraagt daarna of je een lijst wilt', () => {
  const { shopping: _, ...old } = { ...defaultState(), setupDone: true };
  expect(parseState({ ...old, custom: { ...old.custom, persons: 4 } })!.shopping).toEqual({ on: null, persons: 4, days: [], have: [] });
  expect(parseState({ ...old, shopping: { on: true, persons: 99, days: ['x', '2026-12-23'], have: ['kip', 'steen'] } })!.shopping).toEqual({ on: true, persons: 8, days: ['2026-12-23'], have: ['kip'] });
});
