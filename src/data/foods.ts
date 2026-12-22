import { localize } from '../i18n';

export type Allergen =
  | 'gluten' | 'melk' | 'ei' | 'vis' | 'schaaldieren' | 'weekdieren' | 'pinda' | 'noten'
  | 'soja' | 'sesam' | 'mosterd' | 'selderij' | 'lupine' | 'sulfiet';

/** De veertien allergenen die in de EU op het etiket moeten staan. */
export const ALLERGENS: { key: Allergen; name: string }[] = localize<{ key: Allergen; name: string }>([
  { key: 'gluten', name: 'Gluten' },
  { key: 'melk', name: 'Melk' },
  { key: 'ei', name: 'Ei' },
  { key: 'noten', name: 'Noten' },
  { key: 'pinda', name: 'Pinda' },
  { key: 'soja', name: 'Soja' },
  { key: 'vis', name: 'Vis' },
  { key: 'schaaldieren', name: 'Schaaldieren' },
  { key: 'weekdieren', name: 'Weekdieren' },
  { key: 'sesam', name: 'Sesam' },
  { key: 'mosterd', name: 'Mosterd' },
  { key: 'selderij', name: 'Selderij' },
  { key: 'lupine', name: 'Lupine' },
  { key: 'sulfiet', name: 'Sulfiet' },
], 'name');

export type Kind = 'plant' | 'vlees' | 'varken' | 'vis' | 'zuivel' | 'ei' | 'honing';

export interface Food {
  name: string;
  /** Korte naam voor in de titel van een gerecht. */
  short: string;
  /** Per 100 gram: kcal, eiwit, koolhydraten, vet. Afgeronde richtwaarden. */
  per100: [number, number, number, number];
  kind: Kind;
  allergens: Allergen[];
  /** Bevat duidelijk lactose. Harde kaas en lactosevrije zuivel niet. */
  lactose?: boolean;
  /** Vervangers, de beste eerst. */
  swaps: string[];
  /** Gewicht van één stuk, met de naam voor één en voor meer stuks. */
  piece?: [number, string, string];
  unit?: 'ml';
}

type Extra = Partial<Pick<Food, 'kind' | 'allergens' | 'lactose' | 'swaps' | 'piece' | 'unit' | 'short'>>;
const f = (name: string, kcal: number, protein: number, carbs: number, fat: number, extra: Extra = {}): Food => ({
  name, short: name, per100: [kcal, protein, carbs, fat], kind: 'plant', allergens: [], swaps: [], ...extra,
});

const FOOD = {
  // Granen en zetmeel (droog gewogen, tenzij anders vermeld)
  havermout: f('havermout', 370, 13, 60, 7, { allergens: ['gluten'], swaps: ['havermoutGv', 'boekweitvlokken'] }),
  havermoutGv: f('glutenvrije havermout', 370, 13, 60, 7, { swaps: ['boekweitvlokken'] }),
  boekweitvlokken: f('boekweitvlokken', 345, 12, 70, 3),
  granola: f('granola', 440, 10, 62, 16, { kind: 'honing', allergens: ['gluten', 'noten', 'soja', 'sesam'], swaps: ['havermout', 'havermoutGv', 'boekweitvlokken'] }),
  brood: f('volkorenbrood', 240, 10, 41, 3, { short: 'brood', allergens: ['gluten', 'soja'], swaps: ['broodGv', 'maiswafel'], piece: [35, 'snee volkorenbrood', 'sneden volkorenbrood'] }),
  broodGv: f('glutenvrij brood', 245, 5, 45, 5, { short: 'brood', allergens: ['ei', 'soja', 'lupine'], swaps: ['maiswafel', 'rijstwafel'], piece: [35, 'snee glutenvrij brood', 'sneden glutenvrij brood'] }),
  wrap: f('volkoren wrap', 300, 9, 49, 7, { short: 'wrap', allergens: ['gluten'], swaps: ['wrapMais'], piece: [62, 'volkoren wrap', 'volkoren wraps'] }),
  wrapMais: f('maiswrap', 280, 6, 52, 4, { short: 'wrap', swaps: ['rijstwafel'], piece: [62, 'maiswrap', 'maiswraps'] }),
  rijstwafel: f('rijstwafel', 385, 8, 81, 3, { swaps: ['maiswafel'], piece: [9, 'rijstwafel', 'rijstwafels'] }),
  maiswafel: f('maiswafel', 380, 8, 81, 2, { swaps: ['rijstwafel'], piece: [8, 'maiswafel', 'maiswafels'] }),
  pasta: f('volkoren pasta', 350, 13, 64, 2.5, { short: 'pasta', allergens: ['gluten'], swaps: ['pastaGv', 'rijst'] }),
  pastaGv: f('glutenvrije pasta van mais en rijst', 355, 7, 78, 1.5, { short: 'pasta', swaps: ['rijst'] }),
  rijst: f('zilvervliesrijst', 355, 8, 74, 3, { short: 'rijst', swaps: ['quinoa', 'aardappel'] }),
  quinoa: f('quinoa', 370, 14, 62, 6, { swaps: ['rijst'] }),
  couscous: f('volkoren couscous', 355, 13, 68, 2, { short: 'couscous', allergens: ['gluten'], swaps: ['quinoa', 'rijst'] }),
  aardappel: f('aardappelen', 80, 2, 17, 0.1, { swaps: ['zoeteAardappel', 'rijst'] }),
  zoeteAardappel: f('zoete aardappel', 90, 1.6, 20, 0.1, { swaps: ['aardappel'] }),

  // Zuivel en plantaardige varianten
  melk: f('halfvolle melk', 47, 3.4, 4.7, 1.5, { short: 'melk', kind: 'zuivel', allergens: ['melk'], lactose: true, swaps: ['melkLv', 'sojadrink', 'haverdrink', 'rijstdrink'], unit: 'ml' }),
  melkLv: f('lactosevrije melk', 45, 3.4, 4.6, 1.5, { short: 'melk', kind: 'zuivel', allergens: ['melk'], swaps: ['sojadrink', 'haverdrink', 'rijstdrink'], unit: 'ml' }),
  sojadrink: f('sojadrink', 39, 3.3, 2.5, 1.8, { allergens: ['soja'], swaps: ['haverdrink', 'rijstdrink'], unit: 'ml' }),
  haverdrink: f('haverdrink', 45, 0.8, 7, 1.4, { allergens: ['gluten'], swaps: ['rijstdrink', 'sojadrink'], unit: 'ml' }),
  rijstdrink: f('rijstdrink', 48, 0.2, 9.8, 1, { swaps: ['sojadrink'], unit: 'ml' }),
  yoghurt: f('magere yoghurt', 40, 4.5, 4.8, 0.2, { short: 'yoghurt', kind: 'zuivel', allergens: ['melk'], lactose: true, swaps: ['yoghurtLv', 'sojayoghurt', 'kokosyoghurt'] }),
  yoghurtLv: f('lactosevrije yoghurt', 48, 4.2, 4.5, 1.5, { short: 'yoghurt', kind: 'zuivel', allergens: ['melk'], swaps: ['sojayoghurt', 'kokosyoghurt'] }),
  griekse: f('Griekse yoghurt', 75, 8, 4, 3, { kind: 'zuivel', allergens: ['melk'], lactose: true, swaps: ['yoghurtLv', 'sojayoghurt', 'kokosyoghurt'] }),
  kwark: f('magere kwark', 58, 9.5, 4, 0.2, { short: 'kwark', kind: 'zuivel', allergens: ['melk'], lactose: true, swaps: ['yoghurtLv', 'sojayoghurt', 'kokosyoghurt'] }),
  sojayoghurt: f('sojayoghurt', 50, 4, 2.3, 2.3, { allergens: ['soja'], swaps: ['kokosyoghurt'] }),
  kokosyoghurt: f('kokosyoghurt', 95, 0.8, 7, 7, { swaps: ['sojayoghurt'] }),
  huttenkase: f('hüttenkäse', 95, 12, 2.5, 4, { kind: 'zuivel', allergens: ['melk'], lactose: true, swaps: ['hummus', 'avocado', 'wittebonen'] }),
  feta: f('feta', 270, 16, 1, 22, { kind: 'zuivel', allergens: ['melk'], lactose: true, swaps: ['olijven', 'avocado'] }),
  kaas: f('jonge kaas', 370, 24, 0, 30, { short: 'kaas', kind: 'zuivel', allergens: ['melk'], swaps: ['hummus', 'avocado'] }),
  mozzarella: f('mozzarella', 250, 18, 1.5, 19, { kind: 'zuivel', allergens: ['melk'], lactose: true, swaps: ['avocado', 'olijven'] }),

  // Eiwitbronnen
  kip: f('kipfilet', 110, 23, 0, 1.8, { short: 'kip', kind: 'vlees', swaps: ['kalkoen', 'tofu', 'kikkererwten', 'zwartebonen'] }),
  kalkoen: f('kalkoenfilet', 108, 24, 0, 1.2, { short: 'kalkoen', kind: 'vlees', swaps: ['kip', 'tofu', 'kikkererwten', 'zwartebonen'] }),
  rund: f('mager rundergehakt', 155, 21, 0, 8, { short: 'rundergehakt', kind: 'vlees', swaps: ['kalkoen', 'linzen', 'zwartebonen', 'tofu'] }),
  ham: f('magere ham', 110, 19, 1, 3, { short: 'ham', kind: 'varken', swaps: ['kalkoen', 'hummus', 'avocado'] }),
  zalm: f('zalmfilet', 200, 20, 0, 13, { short: 'zalm', kind: 'vis', allergens: ['vis'], swaps: ['kip', 'tofu', 'kikkererwten', 'wittebonen'] }),
  kabeljauw: f('kabeljauwfilet', 80, 18, 0, 0.8, { short: 'kabeljauw', kind: 'vis', allergens: ['vis'], swaps: ['kip', 'tofu', 'wittebonen', 'kikkererwten'] }),
  tonijn: f('tonijn uit blik', 110, 25, 0, 1, { short: 'tonijn', kind: 'vis', allergens: ['vis'], swaps: ['kip', 'kikkererwten', 'wittebonen'] }),
  ei: f('ei', 140, 12.5, 1, 10, { kind: 'ei', allergens: ['ei'], swaps: ['tofu', 'hummus', 'avocado'], piece: [55, 'ei', 'eieren'] }),
  tofu: f('tofu', 125, 13, 2, 7.5, { allergens: ['soja'], swaps: ['kikkererwten', 'zwartebonen', 'champignons'] }),
  kikkererwten: f('uitgelekte kikkererwten', 120, 7, 16, 2.4, { short: 'kikkererwten', swaps: ['wittebonen', 'zwartebonen', 'linzen'] }),
  zwartebonen: f('uitgelekte zwarte bonen', 115, 8, 16, 0.6, { short: 'zwarte bonen', swaps: ['kidneybonen', 'linzen', 'kikkererwten'] }),
  kidneybonen: f('uitgelekte kidneybonen', 115, 8, 16, 0.6, { short: 'kidneybonen', swaps: ['zwartebonen', 'linzen'] }),
  wittebonen: f('uitgelekte witte bonen', 105, 7, 15, 0.5, { short: 'witte bonen', swaps: ['kikkererwten', 'zwartebonen'] }),
  linzen: f('uitgelekte linzen', 110, 8.5, 16, 0.5, { short: 'linzen', swaps: ['zwartebonen', 'kikkererwten'] }),
  hummus: f('hummus', 280, 7, 11, 22, { allergens: ['sesam'], swaps: ['avocado', 'wittebonen'] }),

  // Groenten
  broccoli: f('broccoli', 32, 3, 3, 0.5, { swaps: ['boontjes', 'courgette', 'wortel'] }),
  boontjes: f('sperzieboontjes', 30, 2, 4, 0.2, { swaps: ['broccoli', 'courgette'] }),
  spinazie: f('spinazie', 22, 2.6, 1, 0.5, { swaps: ['sla', 'courgette'] }),
  paprika: f('paprika', 28, 1, 5, 0.2, { swaps: ['wortel', 'courgette'], piece: [150, 'paprika', "paprika's"] }),
  courgette: f('courgette', 18, 1.5, 2, 0.3, { swaps: ['boontjes', 'wortel'] }),
  wortel: f('wortel', 36, 0.8, 7, 0.2, { swaps: ['komkommer', 'paprika'] }),
  tomaat: f('kerstomaten', 22, 0.8, 3.5, 0.3, { short: 'tomaat', swaps: ['paprika', 'komkommer'] }),
  tomatenblokjes: f('tomatenblokjes uit blik', 24, 1.2, 4, 0.2, { short: 'tomatensaus', swaps: ['paprika', 'courgette'] }),
  komkommer: f('komkommer', 13, 0.6, 2, 0.1, { swaps: ['wortel', 'tomaat'] }),
  sla: f('gemengde sla', 16, 1.3, 1.5, 0.3, { short: 'sla', swaps: ['spinazie', 'komkommer'] }),
  champignons: f('champignons', 22, 3, 1, 0.3, { swaps: ['courgette', 'paprika'] }),
  mais: f('mais', 90, 3, 16, 1.3, { swaps: ['wortel', 'paprika'] }),
  ui: f('ui', 38, 1.2, 7.5, 0.1, { swaps: ['wortel', 'paprika'] }),
  avocado: f('avocado', 170, 2, 2, 17, { swaps: ['hummus', 'olijven', 'komkommer'] }),
  olijven: f('olijven', 145, 1, 1, 15, { swaps: ['avocado', 'komkommer'] }),

  // Fruit
  banaan: f('banaan', 92, 1.1, 20, 0.2, { swaps: ['peer', 'appel'], piece: [120, 'banaan', 'bananen'] }),
  appel: f('appel', 54, 0.3, 12, 0.2, { swaps: ['peer', 'banaan'], piece: [140, 'appel', 'appels'] }),
  peer: f('peer', 56, 0.3, 12, 0.2, { swaps: ['banaan', 'appel'], piece: [150, 'peer', 'peren'] }),
  bessen: f('blauwe bessen of diepvriesfruit', 45, 0.9, 8, 0.4, { short: 'bessen', swaps: ['banaan', 'appel'] }),
  mandarijn: f('mandarijn', 46, 0.7, 9.5, 0.2, { swaps: ['appel', 'banaan'], piece: [70, 'mandarijn', 'mandarijnen'] }),
  rozijnen: f('rozijnen', 305, 3, 70, 0.5, { allergens: ['sulfiet'], swaps: ['banaan'] }),

  // Noten, zaden en smaakmakers
  amandelen: f('amandelen', 610, 22, 6, 53, { allergens: ['noten'], swaps: ['pompoenpitten', 'zonnebloempitten'] }),
  notenmix: f('ongezouten noten', 630, 18, 10, 56, { short: 'noten', allergens: ['noten', 'pinda'], swaps: ['pompoenpitten', 'zonnebloempitten'] }),
  pompoenpitten: f('pompoenpitten', 580, 30, 5, 48, { swaps: ['zonnebloempitten'] }),
  zonnebloempitten: f('zonnebloempitten', 600, 21, 12, 51, { swaps: ['pompoenpitten'] }),
  pindakaas: f('pindakaas', 625, 24, 14, 51, { allergens: ['pinda'], swaps: ['amandelpasta', 'zonnebloempasta'] }),
  amandelpasta: f('amandelpasta', 625, 22, 8, 55, { allergens: ['noten'], swaps: ['zonnebloempasta'] }),
  zonnebloempasta: f('zonnebloempittenpasta', 610, 20, 14, 53, { swaps: ['pindakaas'] }),
  honing: f('honing', 320, 0.3, 80, 0, { kind: 'honing', swaps: ['ahornsiroop'] }),
  ahornsiroop: f('ahornsiroop', 265, 0, 67, 0),
  olijfolie: f('olijfolie', 900, 0, 0, 100, { swaps: ['zonnebloemolie'], unit: 'ml' }),
  zonnebloemolie: f('zonnebloemolie', 900, 0, 0, 100, { swaps: ['olijfolie'], unit: 'ml' }),
  pesto: f('groene pesto', 450, 5, 6, 45, { short: 'pesto', kind: 'zuivel', allergens: ['melk', 'noten'], swaps: ['olijven', 'avocado'] }),
  sojasaus: f('sojasaus', 60, 8, 6, 0, { allergens: ['soja', 'gluten'], swaps: ['tamari', 'citroen'], unit: 'ml' }),
  tamari: f('tamari (glutenvrije sojasaus)', 60, 10, 5, 0, { short: 'tamari', allergens: ['soja'], swaps: ['citroen'], unit: 'ml' }),
  citroen: f('citroensap', 25, 0.4, 3, 0, { unit: 'ml' }),
  kerrie: f('kerriepoeder', 325, 14, 25, 14, { allergens: ['mosterd', 'selderij'], swaps: ['komijn'] }),
  komijn: f('komijn', 375, 18, 34, 22, { swaps: ['kerrie'] }),
  kokosmelk: f('lichte kokosmelk', 75, 0.8, 2, 7, { short: 'kokosmelk', swaps: ['tomatenblokjes'], unit: 'ml' }),
} satisfies Record<string, Food>;

export type FoodId = keyof typeof FOOD;
export const foods: Record<FoodId, Food> = FOOD;

const ids = Object.keys(foods) as FoodId[];
const from = (id: FoodId) => ids.indexOf(id);

/** Afdelingen van de winkel, in de volgorde waarin de ingrediënten hierboven staan. */
export const AISLES: { name: string; foods: FoodId[] }[] = localize<{ name: string; foods: FoodId[] }>([
  { name: 'Groenten en fruit', foods: [...ids.slice(from('broccoli'), from('amandelen')), 'aardappel', 'zoeteAardappel', 'citroen'] },
  { name: 'Brood en granen', foods: ids.slice(0, from('aardappel')) },
  { name: 'Zuivel en plantaardige drinks', foods: ids.slice(from('melk'), from('kip')) },
  { name: 'Vlees, vis, ei en bonen', foods: ids.slice(from('kip'), from('broccoli')) },
  { name: 'Noten, olie en smaakmakers', foods: ids.slice(from('amandelen')).filter((id) => id !== 'citroen') },
], 'name');
