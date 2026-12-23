import { describe, expect, it } from 'vitest';
import { ALLERGENS, foods, type FoodId } from '../data/foods';
import { recipes } from '../data/recipes';
import { adapt, defaultCustom, defaultFood, DIETS, isBlocked, options, plate, portionFactor, shoppingList, slotsFor, swapKey, weekMenu } from './meals';
import { DAYS } from './program';
import type { Avoid, FoodPrefs } from './types';

const AVOID: Avoid[] = [...ALLERGENS.map((a) => a.key), 'lactose'];
const prefs = (patch: Partial<FoodPrefs> = {}): FoodPrefs => ({ ...defaultFood(), moments: 5, ...patch });
const monday = '2026-12-21';

/** Kijkt rechtstreeks naar de gegevens, los van isBlocked. */
function violations(p: FoodPrefs, ids: FoodId[]) {
  return ids.filter((id) => {
    const food = foods[id];
    return (
      p.dislikes.includes(id) ||
      food.allergens.some((a) => p.avoid.includes(a)) ||
      (p.avoid.includes('lactose') && food.lactose) ||
      (p.diet === 'geenVarken' && food.kind === 'varken') ||
      (p.diet !== 'alles' && p.diet !== 'geenVarken' && ['vlees', 'varken'].includes(food.kind)) ||
      (['vegetarisch', 'veganistisch'].includes(p.diet) && food.allergens.includes('vis')) ||
      (p.diet === 'veganistisch' && (['zuivel', 'ei', 'honing'].includes(food.kind) || food.allergens.some((a) => a === 'melk' || a === 'ei')))
    );
  });
}

describe('recepten', () => {
  it('gebruiken bestaande ingrediënten en hebben een eigen id', () => {
    expect(new Set(recipes.map((r) => r.id)).size).toBe(recipes.length);
    for (const r of recipes) {
      for (const i of r.ingredients) expect(foods[i.food], `${r.id}: ${i.food}`).toBeDefined();
      for (const i of r.ingredients) expect(i.amount).toBeGreaterThan(0);
      const required = r.ingredients.filter((i) => !i.optional).map((i) => i.food as string);
      for (const [, id] of [r.name, ...r.steps].join(' ').matchAll(/\{(\w+)\}/g)) expect(required, `${r.id}: {${id}}`).toContain(id);
    }
  });
  it('verwijzen naar bestaande vervangers', () => {
    for (const [id, food] of Object.entries(foods)) for (const s of food.swaps) expect(foods[s as FoodId], `${id}: ${s}`).toBeDefined();
  });
  it('noemen bij benadering de juiste calorieën per ingrediënt', () => {
    for (const [id, { per100: [kcal, p, c, fat] }] of Object.entries(foods)) {
      expect(Math.abs(p * 4 + c * 4 + fat * 9 - kcal), id).toBeLessThan(Math.max(20, kcal * 0.2));
    }
  });
});

describe('allergieën en voorkeuren', () => {
  it('geeft bij elk dieet en elke allergie genoeg keuze', () => {
    for (const { key: diet } of DIETS) {
      for (const avoid of [[], ...AVOID.map((a) => [a])] as Avoid[][]) {
        for (const slot of slotsFor(5)) expect(options(slot, prefs({ diet, avoid })).length, `${diet} ${avoid} ${slot}`).toBeGreaterThanOrEqual(4);
      }
    }
  });
  it('laat nooit iets door wat niet mag, in 3000 willekeurige combinaties', () => {
    let seed = 7;
    const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const ids = Object.keys(foods) as FoodId[];
    for (let n = 0; n < 3000; n++) {
      const p = prefs({
        diet: DIETS[Math.floor(next() * DIETS.length)].key,
        avoid: AVOID.filter(() => next() < 0.25),
        dislikes: ids.filter(() => next() < 0.08),
        swaps: { 'monday-dinner': recipes[Math.floor(next() * recipes.length)].id },
      });
      const custom = { ...defaultCustom(), on: n % 2 === 0, favorites: ids.filter(() => next() < 0.1), seed: n };
      const week = weekMenu(p, custom, monday);
      const used = Object.values(week).flatMap((d) => Object.values(d)).flatMap((d) => d.ingredients.map((i) => i.food));
      expect(violations(p, used)).toEqual([]);
    }
  });
  it('heeft ook een menu als alles wordt aangevinkt', () => {
    for (const { key: diet } of DIETS) {
      for (const slot of slotsFor(5)) expect(options(slot, prefs({ diet, avoid: AVOID })).length, `${diet} ${slot}`).toBeGreaterThan(0);
    }
  });
  it('past de naam aan en zet een ingrediënt nooit twee keer in een gerecht', () => {
    const dish = adapt(recipes.find((r) => r.id === 'kip-rijst')!, prefs({ diet: 'veganistisch' }))!;
    expect(dish.name).toBe('Tofu met rijst en broccoli');
    for (const { key: diet } of DIETS) {
      for (const a of AVOID) {
        for (const slot of slotsFor(5)) {
          for (const d of options(slot, prefs({ diet, avoid: [a] }))) {
            expect(new Set(d.ingredients.map((i) => i.food)).size).toBe(d.ingredients.length);
            expect(d.name + d.steps.join()).not.toMatch(/[{}]|undefined/);
          }
        }
      }
    }
  });
  it('ziet verborgen allergenen in samengestelde producten', () => {
    expect(isBlocked('pesto', prefs({ avoid: ['noten'] }))).toBe(true);
    expect(isBlocked('sojasaus', prefs({ avoid: ['gluten'] }))).toBe(true);
    expect(isBlocked('broodGv', prefs({ diet: 'veganistisch' }))).toBe(true);
    expect(isBlocked('melkLv', prefs({ avoid: ['lactose'] }))).toBe(false);
    expect(isBlocked('melkLv', prefs({ avoid: ['melk'] }))).toBe(true);
  });
});

describe('weekmenu', () => {
  it('volgt het aantal eetmomenten', () => {
    for (const moments of [3, 4, 5] as const) {
      const week = weekMenu(prefs({ moments }), defaultCustom(), monday);
      for (const d of DAYS) expect(Object.keys(week[d.key])).toHaveLength(moments);
    }
  });
  it('komt dicht bij het dagdoel', () => {
    for (const moments of [3, 4, 5] as const) {
      const week = weekMenu(prefs({ moments }), defaultCustom(), monday);
      for (const kcal of [1500, 1900, 2300, 2700]) {
        for (const { key } of DAYS) {
          const factor = portionFactor(week[key], kcal);
          const total = Object.values(week[key]).reduce((n, d) => n + plate(d, factor).kcal, 0);
          expect(Math.abs(total - kcal) / kcal, `${moments} ${kcal} ${key} ${total}`).toBeLessThan(0.1);
        }
      }
    }
  });
  it('houdt een zelf gekozen gerecht vast, maar niet als het niet meer mag', () => {
    const swaps = { [swapKey('monday', 'dinner', false, monday)]: 'zalm-aardappel' };
    expect(weekMenu(prefs({ swaps }), defaultCustom(), monday).monday.dinner!.name).toContain('Zalm');
    expect(weekMenu(prefs({ swaps, avoid: ['vis'] }), defaultCustom(), monday).monday.dinner!.name).not.toContain('Zalm');
  });
  it('gebruikt het eigen schema zodra iemand het aanzet', () => {
    const swaps = { [swapKey('monday', 'dinner', true, monday)]: 'zalm-aardappel' };
    expect(weekMenu(prefs({ swaps }), { ...defaultCustom(), on: true }, monday).monday.dinner!.id).toBe('zalm-aardappel');
    expect(weekMenu(prefs({ swaps }), defaultCustom(), monday)).toEqual(weekMenu(prefs(), defaultCustom(), monday));
  });
  it('kiest favorieten vaker en houdt rekening met tijd en koken voor twee dagen', () => {
    const plan = { ...defaultCustom(), on: true, favorites: ['zalm', 'tonijn'] as FoodId[], cookTwice: true, sameBreakfast: true, maxMinutes: 30 as const };
    const week = weekMenu(prefs(), plan, monday);
    const dishes = Object.values(week).flatMap((d) => Object.values(d));
    expect(dishes.some((d) => d.ingredients.some((i) => i.food === 'zalm'))).toBe(true);
    expect(dishes.every((d) => d.minutes <= 30)).toBe(true);
    expect(week.monday.dinner!.id).toBe(week.tuesday.dinner!.id);
    expect(new Set(Object.values(week).map((d) => d.breakfast!.id)).size).toBe(1);
  });
  it('maakt elke week een ander schema, maar blijft binnen de week gelijk', () => {
    const plan = { ...defaultCustom(), on: true };
    const names = (m: string) => JSON.stringify(Object.values(weekMenu(prefs(), plan, m)).map((d) => d.dinner!.id));
    expect(names(monday)).toBe(names(monday));
    expect(names(monday)).not.toBe(names('2026-12-28'));
  });
});

describe('boodschappen', () => {
  it('telt ingrediënten op en rekent voor meer personen', () => {
    const week = weekMenu(prefs(), defaultCustom(), monday);
    const one = shoppingList([{ menu: week.monday }], 2000, 1).flatMap((g) => g.items);
    const two = shoppingList([{ menu: week.monday }], 2000, 2).flatMap((g) => g.items);
    expect(new Set(one.map((i) => i.food)).size).toBe(one.length);
    // 60 en 120 gram, naar boven afgerond op wat je makkelijk afweegt.
    const grams = (list: typeof one) => parseInt(list.find((i) => i.food === 'havermout')!.text);
    expect([grams(one), grams(two)]).toEqual([75, 125]);
  });
  it('zet elk ingrediënt in precies één afdeling', async () => {
    const { AISLES } = await import('../data/foods');
    expect(AISLES.flatMap((a) => a.foods).sort()).toEqual(Object.keys(foods).sort());
  });
});
