import type { FoodId } from './foods';

export type Course = 'ontbijt' | 'lunch' | 'diner' | 'tussendoor';

export interface Ingredient {
  food: FoodId;
  /** Gram of milliliter voor een portie bij een gemiddelde dag. */
  amount: number;
  /** Mag weg als er geen passende vervanger is. */
  optional?: boolean;
}

export interface Recipe {
  id: string;
  course: Course;
  /** {kip} wordt de korte naam van het ingrediënt, of van zijn vervanger. */
  name: string;
  minutes: number;
  ingredients: Ingredient[];
  steps: string[];
  /** Hier draait het gerecht om. Wie dit niet lust, krijgt ook geen versie met een vervanger. */
  about?: FoodId[];
}

/** 'kip 130, broccoli 150?' Een vraagteken betekent: mag weg. */
const parse = (text: string): Ingredient[] =>
  text.split(', ').map((part) => {
    const [food, amount] = part.split(' ');
    return { food: food as FoodId, amount: parseFloat(amount), ...(amount.endsWith('?') && { optional: true }) };
  });
const r = (id: string, course: Course, name: string, minutes: number, ingredients: string, ...steps: string[]): Recipe => ({
  id, course, name, minutes, ingredients: parse(ingredients), steps,
});

export const recipes: Recipe[] = [
  r('havermoutpap', 'ontbijt', '{havermout} met {banaan}', 10, 'havermout 55, melk 250, banaan 120, honing 8?',
    'Verwarm {melk} met {havermout} en roer 4 minuten op laag vuur.', 'Werk af met {banaan}.'),
  r('yoghurtkom', 'ontbijt', '{yoghurt} met {bessen} en {granola}', 5, 'yoghurt 250, bessen 100, granola 45, pompoenpitten 10?',
    'Schep {yoghurt} in een kom.', 'Verdeel {bessen} en {granola} erover.'),
  r('boterham-ei', 'ontbijt', '{brood} met {ei} en {tomaat}', 10, 'brood 70, ei 110, tomaat 80, olijfolie 5?',
    'Bak {ei} gaar[ei:, of kook 8 minuten].', 'Beleg {brood} en leg {tomaat} erbij.'),
  r('boterham-pindakaas', 'ontbijt', '{brood} met {pindakaas} en {banaan}', 5, 'brood 70, pindakaas 25, banaan 120',
    'Besmeer {brood} met {pindakaas}.', 'Snijd {banaan} in plakjes en leg die erop.'),
  r('overnight', 'ontbijt', '{havermout} uit de koelkast met {appel}', 5, 'havermout 50, yoghurt 150, melk 100, appel 140, amandelen 10?',
    'Meng {havermout}, {yoghurt} en {melk} en laat een nacht in de koelkast staan.', 'Roer er in de ochtend {appel} in blokjes door.'),
  r('pannenkoek', 'ontbijt', 'Pannenkoekjes van {banaan} en {havermout}', 15, 'havermout 50, banaan 120, melk 80, bessen 60?, zonnebloemolie 5?',
    'Mix {havermout}, {banaan} en {melk} tot een dik beslag en laat 5 minuten staan.', 'Bak kleine pannenkoekjes, 2 minuten per kant.'),
  r('smoothie', 'ontbijt', 'Smoothie met {bessen} en {spinazie}', 5, 'bessen 120, banaan 120, melk 250, havermout 30, spinazie 30',
    'Doe alles in de blender en mix een minuut.'),
  r('boterham-kaas', 'ontbijt', '{brood} met {kaas} en {komkommer}', 5, 'brood 70, kaas 30, komkommer 80, appel 140?',
    'Beleg {brood} met {kaas} en {komkommer}.'),

  r('wrap-kip', 'lunch', 'Wrap met {kip} en {avocado}', 15, 'wrap 62, kip 100, avocado 50, sla 40, tomaat 60, olijfolie 5?',
    'Snijd {kip} in reepjes en bak gaar.', 'Vul {wrap} met {avocado}, {sla} en {tomaat}.'),
  r('tonijnsalade', 'lunch', '{brood} met {tonijn} en {komkommer}', 10, 'brood 105, tonijn 80, yoghurt 30, komkommer 80, ui 15?',
    'Meng {tonijn} met {yoghurt}.', 'Beleg {brood} en leg {komkommer} erbij.'),
  r('linzensoep', 'lunch', 'Soep van {linzen} en {tomatenblokjes}', 30, 'linzen 150, tomatenblokjes 200, wortel 80, ui 50?, olijfolie 8, brood 70',
    'Bak {wortel} zacht in de olie.', 'Voeg {linzen}, {tomatenblokjes} en 200 ml water toe en laat 20 minuten koken.', 'Mix fijn en eet met {brood}.'),
  r('couscoussalade', 'lunch', 'Salade met {couscous} en {feta}', 15, 'couscous 65, feta 40, komkommer 80, tomaat 80, kikkererwten 60, olijfolie 6',
    'Maak {couscous} klaar zoals op de verpakking staat en laat afkoelen.', 'Meng met de rest.'),
  r('boterham-kipspread', 'lunch', '{brood} met {hummus} en {wortel}', 5, 'brood 105, hummus 50, wortel 100, sla 30?',
    'Besmeer {brood} met {hummus}.', 'Rasp {wortel} en verdeel die erover.'),
  r('pastasalade', 'lunch', 'Koude {pasta} met {pesto} en {mozzarella}', 20, 'pasta 70, pesto 15, mozzarella 40, tomaat 100, spinazie 40',
    'Kook {pasta} gaar en spoel koud.', 'Meng met {pesto}, {mozzarella}, {tomaat} en {spinazie}.'),
  r('omelet', 'lunch', '{ei} met {champignons} en {brood}', 15, 'ei 110, champignons 100, spinazie 40, brood 70, olijfolie 6',
    'Bak {champignons} en {spinazie} kort aan.', 'Doe {ei} erbij en laat garen. Eet met {brood}.'),
  r('rijstbowl', 'lunch', 'Kom met {rijst}, {zwartebonen} en {mais}', 25, 'rijst 60, zwartebonen 120, mais 60, paprika 75, avocado 40',
    'Kook {rijst} gaar.', 'Verdeel {zwartebonen}, {mais}, {paprika} en {avocado} erover.'),
  r('boterham-ham', 'lunch', '{brood} met {ham} en {sla}', 5, 'brood 105, ham 50, sla 30, tomaat 80, appel 140?',
    'Beleg {brood} met {ham}, {sla} en {tomaat}.'),

  r('kip-rijst', 'diner', '{kip} met {rijst} en {broccoli}', 30, 'kip 130, rijst 70, broccoli 200, sojasaus 10?, olijfolie 8',
    'Kook {rijst} gaar.', 'Bak {kip} rondom bruin en gaar.', 'Stoom {broccoli} 5 minuten en meng alles.'),
  r('zalm-aardappel', 'diner', '{zalm} met {aardappel} en {boontjes}', 30, 'zalm 120, aardappel 250, boontjes 200, olijfolie 5',
    'Kook {aardappel} 20 minuten en {boontjes} 8 minuten.', 'Bak {zalm} op middelhoog vuur gaar.'),
  r('bolognese', 'diner', '{pasta} met {rund} en {tomatenblokjes}', 30, 'pasta 75, rund 100, tomatenblokjes 200, wortel 60, ui 40?, olijfolie 5',
    'Bak {rund} met {wortel} aan in de olie.', 'Voeg {tomatenblokjes} toe en laat 15 minuten pruttelen.', 'Kook {pasta} gaar en meng.'),
  { ...r('curry', 'diner', 'Curry met {kikkererwten} en {spinazie}', 25, 'kikkererwten 150, kokosmelk 120, spinazie 100, rijst 65, ui 40?, kerrie 4?, olijfolie 5',
    'Kook {rijst} gaar.', 'Fruit de kruiden kort in de olie en voeg {kikkererwten} en {kokosmelk} toe.', 'Laat 10 minuten koken en roer {spinazie} erdoor.'), about: ['kerrie'] },
  r('chili', 'diner', 'Chili met {kidneybonen} en {rund}', 35, 'kidneybonen 120, rund 80, tomatenblokjes 200, paprika 75, rijst 55, komijn 2?, olijfolie 5',
    'Bak {rund} en {paprika} aan.', 'Voeg {kidneybonen} en {tomatenblokjes} toe en laat 20 minuten pruttelen.', 'Kook {rijst} gaar.'),
  r('kabeljauw', 'diner', '{kabeljauw} uit de oven met {courgette}', 35, 'kabeljauw 150, aardappel 280, courgette 200, tomaat 100, olijfolie 12, citroen 10?',
    'Snijd {aardappel} in blokjes en rooster 15 minuten op 200 graden.', 'Leg {kabeljauw}, {courgette} en {tomaat} erbij en bak nog 15 minuten.'),
  r('fajita', 'diner', 'Wraps met {kalkoen} en {paprika}', 20, 'wrap 124, kalkoen 110, paprika 150, ui 40?, yoghurt 40?, olijfolie 6',
    'Bak {kalkoen} in reepjes gaar, samen met {paprika}.', 'Vul {wrap}.'),
  r('stamppot', 'diner', 'Stamppot van {aardappel} en {wortel}', 35, 'aardappel 300, wortel 200, linzen 120, melk 40, olijfolie 10',
    'Kook {aardappel} en {wortel} samen gaar.', 'Stamp fijn met {melk} en de olie.', 'Warm {linzen} op en schep erover.'),
  r('wok', 'diner', 'Wok met {tofu} en {paprika}', 20, 'tofu 130, rijst 65, paprika 150, broccoli 100, sojasaus 12?, zonnebloemolie 8',
    'Kook {rijst} gaar.', 'Bak {tofu} krokant en haal uit de pan.', 'Bak de groenten kort en meng alles.'),
  r('zoete-aardappel', 'diner', 'Gevulde {zoeteAardappel} met {zwartebonen}', 45, 'zoeteAardappel 300, zwartebonen 130, mais 50, avocado 50, yoghurt 40?',
    'Prik gaatjes in {zoeteAardappel} en bak 40 minuten op 200 graden.', 'Vul met {zwartebonen}, {mais} en {avocado}.'),
  r('pasta-groen', 'diner', '{pasta} met {courgette} en {kip}', 25, 'pasta 75, courgette 200, kip 90, pesto 15, olijfolie 5',
    'Kook {pasta} gaar.', 'Bak {kip} gaar en voeg {courgette} toe.', 'Meng met {pesto}.'),
  r('frittata', 'diner', 'Ovenschotel met {ei} en {aardappel}', 35, 'ei 165, aardappel 220, spinazie 100, paprika 75, olijfolie 6',
    'Kook {aardappel} in plakjes 10 minuten.', 'Leg alles in een ovenschaal en bak 20 minuten op 190 graden.'),

  r('fruit-noten', 'tussendoor', '{appel} met {notenmix}', 1, 'appel 140, notenmix 20'),
  r('yoghurt-fruit', 'tussendoor', '{griekse} met {bessen}', 3, 'griekse 150, bessen 80, honing 5?'),
  r('wafel-pindakaas', 'tussendoor', '{rijstwafel} met {pindakaas}', 3, 'rijstwafel 18, pindakaas 20'),
  r('groenten-hummus', 'tussendoor', '{wortel} en {komkommer} met {hummus}', 5, 'wortel 80, komkommer 80, hummus 40'),
  r('kwark-banaan', 'tussendoor', '{kwark} met {banaan}', 3, 'kwark 150, banaan 120'),
  r('wafel-huttenkase', 'tussendoor', '{maiswafel} met {huttenkase}', 3, 'maiswafel 16, huttenkase 70, tomaat 50?'),
  r('mandarijn-amandel', 'tussendoor', '{mandarijn} en {amandelen}', 1, 'mandarijn 140, amandelen 15'),
  r('ei-komkommer', 'tussendoor', '{ei} met {komkommer}', 10, 'ei 55, komkommer 100, rijstwafel 9', 'Maak {ei} klaar.[ei: Een ei is hard na 8 minuten koken.]'),
  r('peer-pitten', 'tussendoor', '{peer} met {pompoenpitten}', 1, 'peer 150, pompoenpitten 15'),
  r('boterhammetje', 'tussendoor', '{brood} met {banaan}', 3, 'brood 35, banaan 120'),
];
