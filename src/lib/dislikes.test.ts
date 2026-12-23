import { afterEach, describe, expect, it } from 'vitest';
import { foods, type FoodId } from '../data/foods';
import { GROUPS, RELATED } from '../data/related';
import { LANGS, setLang } from '../i18n';
import { foodName, foodShort } from './foodText';
import { defaultCustom, defaultFood, DIETS, isBlocked, options, plate, shoppingList, slotsFor, weekMenu } from './meals';
import { DAYS } from './program';
import type { FoodPrefs } from './types';

const ids = Object.keys(foods) as FoodId[];
const monday = '2026-12-21';
const without = (dislikes: FoodId[], patch: Partial<FoodPrefs> = {}): FoodPrefs => ({ ...defaultFood(), moments: 5, dislikes, ...patch });
const dishes = (p: FoodPrefs) => slotsFor(5).flatMap((s) => options(s, p));
const letters = '[\\p{L}]';
const word = (text: string, name: string) => new RegExp(`(?<!${letters})${name.replace(/[()]/g, '\\$&')}(?!${letters})`, 'iu').test(text);
afterEach(() => setLang('nl'));

describe('wat iemand niet lust', () => {
  it('zit nergens in: niet in het menu, het eigen schema of de boodschappen, ook niet als favoriet of eerder gekozen', () => {
    for (const id of ids) {
      const all = dishes(without([]));
      const liked = Object.fromEntries(all.map((d) => [d.id, '2026-12-14']));
      const swaps = Object.fromEntries(DAYS.flatMap((d) => slotsFor(5).map((s) => [`${d.key}-${s}`, options(s, without([])).find((x) => x.ingredients.some((i) => i.food === id))?.id ?? ''])));
      const p = without([id], { liked, swaps });
      const banned = [id, ...(RELATED[id] ?? [])];
      for (const on of [false, true]) {
        const week = weekMenu(p, { ...defaultCustom(), on, favorites: [id] }, monday);
        const list = shoppingList(DAYS.map((d) => ({ menu: week[d.key] })), 2200).flatMap((g) => g.items.map((i) => i.food));
        expect(list.filter((f) => banned.includes(f)), id).toEqual([]);
        expect(Object.values(week).flatMap((d) => Object.values(d)).length, id).toBe(35);
      }
    }
  });
  it('wordt ook niet genoemd in de naam, de bereiding of de hoeveelheden, in drie talen', () => {
    // Deze woorden zijn een ander product: kokosmelk is geen melk, zoete aardappel geen aardappel.
    const other = /^salade|fromage blanc|zoete aardappel|sweet potato|patate douce|kokosmelk|coconut milk|lait de coco|kokosyoghurt/gi;
    const found = new Set<string>();
    for (const { key: lang } of LANGS) {
      setLang(lang);
      for (const id of ids) {
        // 'Brood' mag blijven staan als iemand alleen glutenvrij brood niet lust.
        const shared = ids.some((x) => foodShort(x) === foodShort(id) && !isBlocked(x, without([id])));
        const names = shared ? [foodName(id)] : [foodName(id), foodShort(id)];
        for (const d of dishes(without([id]))) {
          const text = [d.name, ...d.steps, ...plate(d, 1).items].join(' | ').replace(['zoeteAardappel', 'kwark'].includes(id) || id.startsWith('kokos') ? /$^/ : other, '');
          for (const name of names) if (word(text, name)) found.add(`${lang} ${id} "${name}": ${text}`);
          expect(text).not.toMatch(/[[\]{}]/);
        }
      }
    }
    expect([...found]).toEqual([]);
  });
  it('laat genoeg keuze over, voor elk ingrediënt en elke soort, bij elk dieet', () => {
    const few: string[] = [];
    for (const { key: diet } of DIETS) for (const list of [...ids.map((i) => [i]), ...GROUPS.map((g) => g.foods)]) for (const slot of slotsFor(5)) {
      const n = options(slot, without(list, { diet })).length;
      if (n < 3) few.push(`${diet} ${list} ${slot}: ${n}`);
    }
    expect(few).toEqual([]);
  });
  it('geeft bij een hele soort ook geen verwant product', () => {
    for (const g of GROUPS) for (const d of dishes(without(g.foods))) expect(d.ingredients.filter((i) => g.foods.includes(i.food)), `${g.key} ${d.name}`).toEqual([]);
    const p = without(['yoghurt']);
    for (const id of ['yoghurtLv', 'griekse', 'sojayoghurt'] as FoodId[]) expect(isBlocked(id, p)).toBe(true);
  });
  it('geeft wie geen curry of wrap lust ook geen curry of wrap', () => {
    expect(dishes(without(['kerrie'])).map((d) => d.name).join()).not.toMatch(/curry/i);
    expect(dishes(without(['wrap'])).map((d) => d.name).join()).not.toMatch(/wrap/i);
  });
});
