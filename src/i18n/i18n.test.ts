import { afterEach, describe, expect, it } from 'vitest';
import { foods, type FoodId } from '../data/foods';
import { HOWTO } from '../data/howto';
import { recipes } from '../data/recipes';
import { applyImpact, EASIER } from '../data/variants';
import { workouts } from '../data/workouts';
import { adapt, defaultFood, DIETS, options, slotsFor } from '../lib/meals';
import { describeFood, foodName } from '../lib/foodText';
import { DAYS } from '../lib/program';
import { getLang, isTranslated, LANGS, setLang, t, td } from './index';
import { foodNames, recipeTexts } from './food';
import { privacy, terms } from './legal';
import { ui } from './ui';

afterEach(() => setLang('nl'));
const base = Object.values(workouts).flatMap((w) => w.exercises);
const all = [...base, ...applyImpact(base, true)];
const holes = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('vertalingen', () => {
  it('zijn er voor elke oefening, tip en lichtere versie', () => {
    const texts = [...Object.values(workouts).map((w) => w.title), ...all.flatMap((e) => [e.name, e.reps, e.tip]), ...Object.values(EASIER)];
    expect(texts.filter((text) => !isTranslated(text))).toEqual([]);
  });
  it('houden dezelfde invulplekken als het Nederlands', () => {
    for (const [nl, others] of Object.entries(ui)) for (const text of others) expect(holes(text), nl).toEqual(holes(nl));
  });
  it('gebruiken in elk recept bestaande ingrediënten en evenveel stappen', () => {
    expect(Object.keys(recipeTexts).sort()).toEqual(recipes.map((r) => r.id).sort());
    for (const r of recipes) {
      const required = r.ingredients.filter((i) => !i.optional).map((i) => i.food as string);
      for (const text of [recipeTexts[r.id].en, recipeTexts[r.id].fr]) {
        expect(text, r.id).toHaveLength(r.steps.length + 1);
        expect(new Set(holes(text[0])), r.id).toEqual(new Set(holes(r.name)));
        for (const id of holes(text.join(' '))) expect(required, `${r.id}: {${id}}`).toContain(id);
      }
    }
  });
  it('noemen elk ingrediënt, met een meervoud als het per stuk telt', () => {
    for (const id of Object.keys(foods) as FoodId[]) {
      for (const lang of ['en', 'fr'] as const) expect(foodNames[id][lang], `${id} ${lang}`).toHaveLength(foods[id].piece ? 4 : 2);
      expect(foodNames[id].fr[1], id).toMatch(/^(le |la |les |l’)/);
    }
  });
  it('hebben even veel onderdelen in de privacytekst en de voorwaarden', () => {
    for (const page of [privacy, terms]) for (const { key } of LANGS) expect(page[key].blocks.map((b) => Object.keys(b)[0])).toEqual(page.nl.blocks.map((b) => Object.keys(b)[0]));
  });
});

describe('taal wisselen', () => {
  it('werkt meteen door in vaste lijsten', () => {
    expect(DAYS[0].name).toBe('Maandag');
    setLang('fr');
    expect(getLang()).toBe('fr');
    expect(DAYS[0].name).toBe('Lundi');
    expect(DIETS[0].name).toBe('Je mange de tout');
    expect(td('Squats met pauze')).toBe('Squats avec pause');
    expect(t('Te zwaar?')).toBe('Trop dur\u00a0?');
  });
  it('verandert de gerechten zelf niet', () => {
    const ids = () => slotsFor(5).map((slot) => options(slot, defaultFood()).map((d) => d.id));
    const nl = ids();
    setLang('en');
    expect(ids()).toEqual(nl);
  });
  it('schrijft hoeveelheden goed', () => {
    setLang('fr');
    expect(describeFood('avocado', 50)).toBe('50 g d’avocat');
    expect(describeFood('hummus', 40)).toBe('40 g de houmous');
    expect(describeFood('banaan', 180)).toBe('1½ banane');
    expect(describeFood('ei', 110)).toBe('2 œufs');
    setLang('en');
    expect(describeFood('banaan', 180)).toBe('1½ bananas');
    expect(foodName('kip')).toBe('chicken breast');
  });
  it('vult vervangers ook in de andere talen in', () => {
    const vegan = { ...defaultFood(), diet: 'veganistisch' as const };
    const dish = () => adapt(recipes.find((r) => r.id === 'kip-rijst')!, vegan)!;
    setLang('en');
    expect(dish().name).toBe('Tofu with rice and broccoli');
    setLang('fr');
    expect(dish().name).toBe('Tofu, riz et brocoli');
    expect(dish().steps[1]).toBe('Fais dorer le tofu de tous les côtés et cuire à point.');
    for (const { key } of LANGS) {
      setLang(key);
      for (const slot of slotsFor(5)) for (const d of options(slot, vegan)) expect(d.name + d.steps.join()).not.toMatch(/[{}]|undefined/);
    }
  });
});

describe('tekeningen', () => {
  it('zijn er voor elke oefening, ook zonder springen', () => {
    for (const e of all) expect(HOWTO[e.name]?.length, e.name).toBeGreaterThanOrEqual(2);
  });
});
