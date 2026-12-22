import type { FoodId } from '../data/foods';

/**
 * Per ingrediënt: naam, korte naam voor in een gerecht en eventueel één stuk en meer stuks.
 * De korte Franse naam heeft een lidwoord, want de bereidingen hebben dat nodig.
 */
type Names = [name: string, short: string, one?: string, many?: string];

export const foodNames: Record<FoodId, { en: Names; fr: Names }> = {
  havermout: { en: ['oats', 'oats'], fr: ['flocons d’avoine', 'les flocons d’avoine'] },
  havermoutGv: { en: ['gluten-free oats', 'gluten-free oats'], fr: ['flocons d’avoine sans gluten', 'les flocons d’avoine sans gluten'] },
  boekweitvlokken: { en: ['buckwheat flakes', 'buckwheat flakes'], fr: ['flocons de sarrasin', 'les flocons de sarrasin'] },
  granola: { en: ['granola', 'granola'], fr: ['granola', 'le granola'] },
  brood: { en: ['wholemeal bread', 'bread', 'slice of wholemeal bread', 'slices of wholemeal bread'], fr: ['pain complet', 'le pain', 'tranche de pain complet', 'tranches de pain complet'] },
  broodGv: { en: ['gluten-free bread', 'bread', 'slice of gluten-free bread', 'slices of gluten-free bread'], fr: ['pain sans gluten', 'le pain', 'tranche de pain sans gluten', 'tranches de pain sans gluten'] },
  wrap: { en: ['wholemeal wrap', 'wrap', 'wholemeal wrap', 'wholemeal wraps'], fr: ['wrap complet', 'le wrap', 'wrap complet', 'wraps complets'] },
  wrapMais: { en: ['corn tortilla', 'tortilla', 'corn tortilla', 'corn tortillas'], fr: ['tortilla de maïs', 'la tortilla', 'tortilla de maïs', 'tortillas de maïs'] },
  rijstwafel: { en: ['rice cake', 'rice cake', 'rice cake', 'rice cakes'], fr: ['galette de riz', 'la galette de riz', 'galette de riz', 'galettes de riz'] },
  maiswafel: { en: ['corn cake', 'corn cake', 'corn cake', 'corn cakes'], fr: ['galette de maïs', 'la galette de maïs', 'galette de maïs', 'galettes de maïs'] },
  pasta: { en: ['wholemeal pasta', 'pasta'], fr: ['pâtes complètes', 'les pâtes'] },
  pastaGv: { en: ['gluten-free corn and rice pasta', 'pasta'], fr: ['pâtes sans gluten de maïs et de riz', 'les pâtes'] },
  rijst: { en: ['brown rice', 'rice'], fr: ['riz complet', 'le riz'] },
  quinoa: { en: ['quinoa', 'quinoa'], fr: ['quinoa', 'le quinoa'] },
  couscous: { en: ['wholemeal couscous', 'couscous'], fr: ['couscous complet', 'le couscous'] },
  aardappel: { en: ['potatoes', 'potatoes'], fr: ['pommes de terre', 'les pommes de terre'] },
  zoeteAardappel: { en: ['sweet potato', 'sweet potato'], fr: ['patate douce', 'la patate douce'] },

  melk: { en: ['semi-skimmed milk', 'milk'], fr: ['lait demi-écrémé', 'le lait'] },
  melkLv: { en: ['lactose-free milk', 'milk'], fr: ['lait sans lactose', 'le lait'] },
  sojadrink: { en: ['soy drink', 'soy drink'], fr: ['boisson au soja', 'la boisson au soja'] },
  haverdrink: { en: ['oat drink', 'oat drink'], fr: ['boisson à l’avoine', 'la boisson à l’avoine'] },
  rijstdrink: { en: ['rice drink', 'rice drink'], fr: ['boisson au riz', 'la boisson au riz'] },
  yoghurt: { en: ['low-fat yoghurt', 'yoghurt'], fr: ['yaourt maigre', 'le yaourt'] },
  yoghurtLv: { en: ['lactose-free yoghurt', 'yoghurt'], fr: ['yaourt sans lactose', 'le yaourt'] },
  griekse: { en: ['Greek yoghurt', 'Greek yoghurt'], fr: ['yaourt grec', 'le yaourt grec'] },
  kwark: { en: ['low-fat quark', 'quark'], fr: ['fromage blanc maigre', 'le fromage blanc'] },
  sojayoghurt: { en: ['soy yoghurt', 'soy yoghurt'], fr: ['yaourt au soja', 'le yaourt au soja'] },
  kokosyoghurt: { en: ['coconut yoghurt', 'coconut yoghurt'], fr: ['yaourt à la noix de coco', 'le yaourt à la noix de coco'] },
  huttenkase: { en: ['cottage cheese', 'cottage cheese'], fr: ['cottage cheese', 'le cottage cheese'] },
  feta: { en: ['feta', 'feta'], fr: ['feta', 'la feta'] },
  kaas: { en: ['young cheese', 'cheese'], fr: ['fromage jeune', 'le fromage'] },
  mozzarella: { en: ['mozzarella', 'mozzarella'], fr: ['mozzarella', 'la mozzarella'] },

  kip: { en: ['chicken breast', 'chicken'], fr: ['filet de poulet', 'le poulet'] },
  kalkoen: { en: ['turkey breast', 'turkey'], fr: ['filet de dinde', 'la dinde'] },
  rund: { en: ['lean minced beef', 'minced beef'], fr: ['haché de bœuf maigre', 'le haché de bœuf'] },
  ham: { en: ['lean ham', 'ham'], fr: ['jambon maigre', 'le jambon'] },
  zalm: { en: ['salmon fillet', 'salmon'], fr: ['filet de saumon', 'le saumon'] },
  kabeljauw: { en: ['cod fillet', 'cod'], fr: ['filet de cabillaud', 'le cabillaud'] },
  tonijn: { en: ['tinned tuna', 'tuna'], fr: ['thon en boîte', 'le thon'] },
  ei: { en: ['egg', 'egg', 'egg', 'eggs'], fr: ['œuf', 'l’œuf', 'œuf', 'œufs'] },
  tofu: { en: ['tofu', 'tofu'], fr: ['tofu', 'le tofu'] },
  kikkererwten: { en: ['drained chickpeas', 'chickpeas'], fr: ['pois chiches égouttés', 'les pois chiches'] },
  zwartebonen: { en: ['drained black beans', 'black beans'], fr: ['haricots noirs égouttés', 'les haricots noirs'] },
  kidneybonen: { en: ['drained kidney beans', 'kidney beans'], fr: ['haricots rouges égouttés', 'les haricots rouges'] },
  wittebonen: { en: ['drained white beans', 'white beans'], fr: ['haricots blancs égouttés', 'les haricots blancs'] },
  linzen: { en: ['drained lentils', 'lentils'], fr: ['lentilles égouttées', 'les lentilles'] },
  hummus: { en: ['hummus', 'hummus'], fr: ['houmous', 'le houmous'] },

  broccoli: { en: ['broccoli', 'broccoli'], fr: ['brocoli', 'le brocoli'] },
  boontjes: { en: ['green beans', 'green beans'], fr: ['haricots verts', 'les haricots verts'] },
  spinazie: { en: ['spinach', 'spinach'], fr: ['épinards', 'les épinards'] },
  paprika: { en: ['bell pepper', 'bell pepper', 'bell pepper', 'bell peppers'], fr: ['poivron', 'le poivron', 'poivron', 'poivrons'] },
  courgette: { en: ['courgette', 'courgette'], fr: ['courgette', 'la courgette'] },
  wortel: { en: ['carrot', 'carrot'], fr: ['carotte', 'la carotte'] },
  tomaat: { en: ['cherry tomatoes', 'tomato'], fr: ['tomates cerises', 'la tomate'] },
  tomatenblokjes: { en: ['tinned chopped tomatoes', 'tomato sauce'], fr: ['tomates concassées en boîte', 'la sauce tomate'] },
  komkommer: { en: ['cucumber', 'cucumber'], fr: ['concombre', 'le concombre'] },
  sla: { en: ['mixed salad leaves', 'salad leaves'], fr: ['salade mélangée', 'la salade'] },
  champignons: { en: ['mushrooms', 'mushrooms'], fr: ['champignons', 'les champignons'] },
  mais: { en: ['sweetcorn', 'sweetcorn'], fr: ['maïs', 'le maïs'] },
  ui: { en: ['onion', 'onion'], fr: ['oignon', 'l’oignon'] },
  avocado: { en: ['avocado', 'avocado'], fr: ['avocat', 'l’avocat'] },
  olijven: { en: ['olives', 'olives'], fr: ['olives', 'les olives'] },

  banaan: { en: ['banana', 'banana', 'banana', 'bananas'], fr: ['banane', 'la banane', 'banane', 'bananes'] },
  appel: { en: ['apple', 'apple', 'apple', 'apples'], fr: ['pomme', 'la pomme', 'pomme', 'pommes'] },
  peer: { en: ['pear', 'pear', 'pear', 'pears'], fr: ['poire', 'la poire', 'poire', 'poires'] },
  bessen: { en: ['blueberries or frozen fruit', 'berries'], fr: ['myrtilles ou fruits surgelés', 'les fruits rouges'] },
  mandarijn: { en: ['mandarin', 'mandarin', 'mandarin', 'mandarins'], fr: ['mandarine', 'la mandarine', 'mandarine', 'mandarines'] },
  rozijnen: { en: ['raisins', 'raisins'], fr: ['raisins secs', 'les raisins secs'] },

  amandelen: { en: ['almonds', 'almonds'], fr: ['amandes', 'les amandes'] },
  notenmix: { en: ['unsalted nuts', 'nuts'], fr: ['noix non salées', 'les noix'] },
  pompoenpitten: { en: ['pumpkin seeds', 'pumpkin seeds'], fr: ['graines de courge', 'les graines de courge'] },
  zonnebloempitten: { en: ['sunflower seeds', 'sunflower seeds'], fr: ['graines de tournesol', 'les graines de tournesol'] },
  pindakaas: { en: ['peanut butter', 'peanut butter'], fr: ['beurre de cacahuète', 'le beurre de cacahuète'] },
  amandelpasta: { en: ['almond butter', 'almond butter'], fr: ['purée d’amandes', 'la purée d’amandes'] },
  zonnebloempasta: { en: ['sunflower seed butter', 'sunflower seed butter'], fr: ['purée de tournesol', 'la purée de tournesol'] },
  honing: { en: ['honey', 'honey'], fr: ['miel', 'le miel'] },
  ahornsiroop: { en: ['maple syrup', 'maple syrup'], fr: ['sirop d’érable', 'le sirop d’érable'] },
  olijfolie: { en: ['olive oil', 'olive oil'], fr: ['huile d’olive', 'l’huile d’olive'] },
  zonnebloemolie: { en: ['sunflower oil', 'sunflower oil'], fr: ['huile de tournesol', 'l’huile de tournesol'] },
  pesto: { en: ['green pesto', 'pesto'], fr: ['pesto vert', 'le pesto'] },
  sojasaus: { en: ['soy sauce', 'soy sauce'], fr: ['sauce soja', 'la sauce soja'] },
  tamari: { en: ['tamari (gluten-free soy sauce)', 'tamari'], fr: ['tamari (sauce soja sans gluten)', 'le tamari'] },
  citroen: { en: ['lemon juice', 'lemon juice'], fr: ['jus de citron', 'le jus de citron'] },
  kerrie: { en: ['curry powder', 'curry powder'], fr: ['curry en poudre', 'le curry'] },
  komijn: { en: ['cumin', 'cumin'], fr: ['cumin', 'le cumin'] },
  kokosmelk: { en: ['light coconut milk', 'coconut milk'], fr: ['lait de coco léger', 'le lait de coco'] },
};

/** Naam en bereiding per recept. */
type Text = [name: string, ...steps: string[]];

export const recipeTexts: Record<string, { en: Text; fr: Text }> = {
  havermoutpap: {
    en: ['{havermout} with {banaan}', 'Heat the {melk} with the {havermout} and stir for 4 minutes over low heat.', 'Top with the {banaan}.'],
    fr: ['{havermout} et {banaan}', 'Fais chauffer {melk} avec {havermout} et remue 4 minutes à feu doux.', 'Termine avec {banaan}.'],
  },
  yoghurtkom: {
    en: ['{yoghurt} with {bessen} and {granola}', 'Spoon the {yoghurt} into a bowl.', 'Scatter the {bessen} and {granola} on top.'],
    fr: ['{yoghurt}, {bessen} et {granola}', 'Verse {yoghurt} dans un bol.', 'Ajoute {bessen} et {granola} par-dessus.'],
  },
  'boterham-ei': {
    en: ['{brood} with {ei} and {tomaat}', 'Fry the {ei} until done[ei:, or boil for 8 minutes].', 'Top the {brood} and serve the {tomaat} on the side.'],
    fr: ['{brood}, {ei} et {tomaat}', 'Fais cuire {ei} à la poêle[ei:, ou 8 minutes à l’eau].', 'Garnis {brood} et sers avec {tomaat}.'],
  },
  'boterham-pindakaas': {
    en: ['{brood} with {pindakaas} and {banaan}', 'Spread the {pindakaas} on the {brood}.', 'Slice the {banaan} and place on top.'],
    fr: ['{brood}, {pindakaas} et {banaan}', 'Tartine {brood} avec {pindakaas}.', 'Coupe {banaan} en rondelles et dispose-les dessus.'],
  },
  overnight: {
    en: ['Overnight {havermout} with {appel}', 'Mix the {havermout}, {yoghurt} and {melk} and leave in the fridge overnight.', 'In the morning, stir in the {appel} in cubes.'],
    fr: ['{havermout} et {appel}, préparés la veille', 'Mélange {havermout}, {yoghurt} et {melk} et laisse une nuit au réfrigérateur.', 'Le matin, ajoute {appel} en dés.'],
  },
  pannenkoek: {
    en: ['Small pancakes with {banaan} and {havermout}', 'Blend the {havermout}, {banaan} and {melk} into a thick batter and leave for 5 minutes.', 'Fry small pancakes, 2 minutes on each side.'],
    fr: ['Petites crêpes : {banaan} et {havermout}', 'Mixe {havermout}, {banaan} et {melk} en une pâte épaisse et laisse reposer 5 minutes.', 'Fais cuire de petites crêpes, 2 minutes de chaque côté.'],
  },
  smoothie: {
    en: ['Smoothie with {bessen} and {spinazie}', 'Put everything in the blender and blend for a minute.'],
    fr: ['Smoothie : {bessen} et {spinazie}', 'Mets tout dans le blender et mixe une minute.'],
  },
  'boterham-kaas': {
    en: ['{brood} with {kaas} and {komkommer}', 'Top the {brood} with the {kaas} and {komkommer}.'],
    fr: ['{brood}, {kaas} et {komkommer}', 'Garnis {brood} avec {kaas} et {komkommer}.'],
  },
  'wrap-kip': {
    en: ['Wrap with {kip} and {avocado}', 'Cut the {kip} into strips and fry until done.', 'Fill the {wrap} with the {avocado}, {sla} and {tomaat}.'],
    fr: ['Wrap : {kip} et {avocado}', 'Coupe {kip} en lanières et fais cuire à point.', 'Garnis {wrap} avec {avocado}, {sla} et {tomaat}.'],
  },
  tonijnsalade: {
    en: ['{brood} with {tonijn} and {komkommer}', 'Mix the {tonijn} with the {yoghurt}.', 'Top the {brood} and serve the {komkommer} on the side.'],
    fr: ['{brood}, {tonijn} et {komkommer}', 'Mélange {tonijn} avec {yoghurt}.', 'Garnis {brood} et sers avec {komkommer}.'],
  },
  linzensoep: {
    en: ['Soup with {linzen} and {tomatenblokjes}', 'Fry the {wortel} in the oil until soft.', 'Add the {linzen}, {tomatenblokjes} and 200 ml of water and simmer for 20 minutes.', 'Blend until smooth and eat with the {brood}.'],
    fr: ['Soupe : {linzen} et {tomatenblokjes}', 'Fais revenir {wortel} dans l’huile.', 'Ajoute {linzen}, {tomatenblokjes} et 200 ml d’eau et laisse cuire 20 minutes.', 'Mixe et mange avec {brood}.'],
  },
  couscoussalade: {
    en: ['Salad with {couscous} and {feta}', 'Prepare the {couscous} as shown on the packet and leave to cool.', 'Mix with the rest.'],
    fr: ['Salade : {couscous} et {feta}', 'Prépare {couscous} selon l’emballage et laisse refroidir.', 'Mélange avec le reste.'],
  },
  'boterham-kipspread': {
    en: ['{brood} with {hummus} and {wortel}', 'Spread the {hummus} on the {brood}.', 'Grate the {wortel} and scatter on top.'],
    fr: ['{brood}, {hummus} et {wortel}', 'Tartine {brood} avec {hummus}.', 'Râpe {wortel} et répartis par-dessus.'],
  },
  pastasalade: {
    en: ['Cold {pasta} with {pesto} and {mozzarella}', 'Cook the {pasta} and rinse with cold water.', 'Mix with the {pesto}, {mozzarella}, {tomaat} and {spinazie}.'],
    fr: ['Salade froide : {pasta}, {pesto} et {mozzarella}', 'Fais cuire {pasta} et rince à l’eau froide.', 'Mélange avec {pesto}, {mozzarella}, {tomaat} et {spinazie}.'],
  },
  omelet: {
    en: ['{ei} with {champignons} and {brood}', 'Briefly fry the {champignons} and {spinazie}.', 'Add the {ei} and cook until done. Eat with the {brood}.'],
    fr: ['{ei}, {champignons} et {brood}', 'Fais revenir brièvement {champignons} et {spinazie}.', 'Ajoute {ei} et laisse cuire à point. Mange avec {brood}.'],
  },
  rijstbowl: {
    en: ['Bowl with {rijst}, {zwartebonen} and {mais}', 'Cook the {rijst}.', 'Arrange the {zwartebonen}, {mais}, {paprika} and {avocado} on top.'],
    fr: ['Bol : {rijst}, {zwartebonen} et {mais}', 'Fais cuire {rijst}.', 'Répartis {zwartebonen}, {mais}, {paprika} et {avocado} par-dessus.'],
  },
  'boterham-ham': {
    en: ['{brood} with {ham} and {sla}', 'Top the {brood} with the {ham}, {sla} and {tomaat}.'],
    fr: ['{brood}, {ham} et {sla}', 'Garnis {brood} avec {ham}, {sla} et {tomaat}.'],
  },
  'kip-rijst': {
    en: ['{kip} with {rijst} and {broccoli}', 'Cook the {rijst}.', 'Fry the {kip} on all sides until brown and done.', 'Steam the {broccoli} for 5 minutes and mix everything.'],
    fr: ['{kip}, {rijst} et {broccoli}', 'Fais cuire {rijst}.', 'Fais dorer {kip} de tous les côtés et cuire à point.', 'Fais cuire {broccoli} 5 minutes à la vapeur et mélange le tout.'],
  },
  'zalm-aardappel': {
    en: ['{zalm} with {aardappel} and {boontjes}', 'Boil the {aardappel} for 20 minutes and the {boontjes} for 8 minutes.', 'Fry the {zalm} over medium heat until done.'],
    fr: ['{zalm}, {aardappel} et {boontjes}', 'Fais cuire {aardappel} 20 minutes et {boontjes} 8 minutes à l’eau.', 'Fais cuire {zalm} à la poêle à feu moyen.'],
  },
  bolognese: {
    en: ['{pasta} with {rund} and {tomatenblokjes}', 'Brown the {rund} with the {wortel} in the oil.', 'Add the {tomatenblokjes} and simmer for 15 minutes.', 'Cook the {pasta} and mix.'],
    fr: ['{pasta}, {rund} et {tomatenblokjes}', 'Fais revenir {rund} avec {wortel} dans l’huile.', 'Ajoute {tomatenblokjes} et laisse mijoter 15 minutes.', 'Fais cuire {pasta} et mélange.'],
  },
  curry: {
    en: ['Curry with {kikkererwten} and {spinazie}', 'Cook the {rijst}.', 'Briefly fry the spices in the oil and add the {kikkererwten} and {kokosmelk}.', 'Simmer for 10 minutes and stir in the {spinazie}.'],
    fr: ['Curry : {kikkererwten} et {spinazie}', 'Fais cuire {rijst}.', 'Fais revenir brièvement les épices dans l’huile et ajoute {kikkererwten} et {kokosmelk}.', 'Laisse cuire 10 minutes et incorpore {spinazie}.'],
  },
  chili: {
    en: ['Chili with {kidneybonen} and {rund}', 'Fry the {rund} and {paprika}.', 'Add the {kidneybonen} and {tomatenblokjes} and simmer for 20 minutes.', 'Cook the {rijst}.'],
    fr: ['Chili : {kidneybonen} et {rund}', 'Fais revenir {rund} et {paprika}.', 'Ajoute {kidneybonen} et {tomatenblokjes} et laisse mijoter 20 minutes.', 'Fais cuire {rijst}.'],
  },
  kabeljauw: {
    en: ['Oven-baked {kabeljauw} with {courgette}', 'Cut the {aardappel} into cubes and roast for 15 minutes at 200 degrees.', 'Add the {kabeljauw}, {courgette} and {tomaat} and bake for another 15 minutes.'],
    fr: ['{kabeljauw} au four et {courgette}', 'Coupe {aardappel} en dés et fais rôtir 15 minutes à 200 degrés.', 'Ajoute {kabeljauw}, {courgette} et {tomaat} et laisse encore 15 minutes au four.'],
  },
  fajita: {
    en: ['Wraps with {kalkoen} and {paprika}', 'Cut the {kalkoen} into strips and fry until done, together with the {paprika}.', 'Fill the {wrap}.'],
    fr: ['Wraps : {kalkoen} et {paprika}', 'Coupe {kalkoen} en lanières et fais cuire à point avec {paprika}.', 'Garnis {wrap}.'],
  },
  stamppot: {
    en: ['Mash with {aardappel} and {wortel}', 'Boil the {aardappel} and {wortel} together until soft.', 'Mash with the {melk} and the oil.', 'Warm the {linzen} and spoon on top.'],
    fr: ['Purée rustique : {aardappel} et {wortel}', 'Fais cuire {aardappel} et {wortel} ensemble à l’eau.', 'Écrase avec {melk} et l’huile.', 'Réchauffe {linzen} et sers par-dessus.'],
  },
  wok: {
    en: ['Stir-fry with {tofu} and {paprika}', 'Cook the {rijst}.', 'Fry the {tofu} until crisp and take out of the pan.', 'Briefly fry the vegetables and mix everything.'],
    fr: ['Wok : {tofu} et {paprika}', 'Fais cuire {rijst}.', 'Fais dorer {tofu} et retire de la poêle.', 'Fais sauter les légumes brièvement et mélange le tout.'],
  },
  'zoete-aardappel': {
    en: ['Stuffed {zoeteAardappel} with {zwartebonen}', 'Prick the {zoeteAardappel} and bake for 40 minutes at 200 degrees.', 'Fill with the {zwartebonen}, {mais} and {avocado}.'],
    fr: ['{zoeteAardappel} au four et {zwartebonen}', 'Pique {zoeteAardappel} et fais cuire 40 minutes au four à 200 degrés.', 'Garnis avec {zwartebonen}, {mais} et {avocado}.'],
  },
  'pasta-groen': {
    en: ['{pasta} with {courgette} and {kip}', 'Cook the {pasta}.', 'Fry the {kip} until done and add the {courgette}.', 'Mix with the {pesto}.'],
    fr: ['{pasta}, {courgette} et {kip}', 'Fais cuire {pasta}.', 'Fais cuire {kip} à point et ajoute {courgette}.', 'Mélange avec {pesto}.'],
  },
  frittata: {
    en: ['Oven dish with {ei} and {aardappel}', 'Slice the {aardappel} and boil for 10 minutes.', 'Put everything in an oven dish and bake for 20 minutes at 190 degrees.'],
    fr: ['Gratin : {ei} et {aardappel}', 'Coupe {aardappel} en tranches et fais cuire 10 minutes à l’eau.', 'Mets tout dans un plat et fais cuire 20 minutes au four à 190 degrés.'],
  },
  'fruit-noten': { en: ['{appel} with {notenmix}'], fr: ['{appel} et {notenmix}'] },
  'yoghurt-fruit': { en: ['{griekse} with {bessen}'], fr: ['{griekse} et {bessen}'] },
  'wafel-pindakaas': { en: ['{rijstwafel} with {pindakaas}'], fr: ['{rijstwafel} et {pindakaas}'] },
  'groenten-hummus': { en: ['{wortel} and {komkommer} with {hummus}'], fr: ['{wortel}, {komkommer} et {hummus}'] },
  'kwark-banaan': { en: ['{kwark} with {banaan}'], fr: ['{kwark} et {banaan}'] },
  'wafel-huttenkase': { en: ['{maiswafel} with {huttenkase}'], fr: ['{maiswafel} et {huttenkase}'] },
  'mandarijn-amandel': { en: ['{mandarijn} and {amandelen}'], fr: ['{mandarijn} et {amandelen}'] },
  'ei-komkommer': { en: ['{ei} with {komkommer}', 'Prepare the {ei}.[ei: An egg is hard-boiled after 8 minutes.]'], fr: ['{ei} et {komkommer}', 'Prépare {ei}.[ei: Un œuf est dur après 8 minutes de cuisson.]'] },
  'peer-pitten': { en: ['{peer} with {pompoenpitten}'], fr: ['{peer} et {pompoenpitten}'] },
  boterhammetje: { en: ['{brood} with {banaan}'], fr: ['{brood} et {banaan}'] },
};
