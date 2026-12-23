import type { FoodId } from './foods';

export interface Pack {
  /** Inhoud van één verpakking of stuk, in gram of milliliter. */
  size: number;
  nl: [string, string];
  en: [string, string];
  fr: [string, string];
}

const beans = (nl: string, en: string, fr: string): Pack => ({ size: 240, nl: [`blik ${nl}`, `blikken ${nl}`], en: [`tin of ${en}`, `tins of ${en}`], fr: [`boîte de ${fr}`, `boîtes de ${fr}`] });

/** Wat je in de winkel per stuk koopt, terwijl het recept in gram of sneden rekent. */
export const PACKS: Partial<Record<FoodId, Pack>> = {
  brood: { size: 800, nl: ['volkorenbrood', 'volkorenbroden'], en: ['wholemeal loaf', 'wholemeal loaves'], fr: ['pain complet', 'pains complets'] },
  broodGv: { size: 400, nl: ['glutenvrij brood', 'glutenvrije broden'], en: ['gluten-free loaf', 'gluten-free loaves'], fr: ['pain sans gluten', 'pains sans gluten'] },
  broccoli: { size: 400, nl: ['broccoli', 'stronken broccoli'], en: ['head of broccoli', 'heads of broccoli'], fr: ['brocoli', 'brocolis'] },
  courgette: { size: 250, nl: ['courgette', 'courgettes'], en: ['courgette', 'courgettes'], fr: ['courgette', 'courgettes'] },
  komkommer: { size: 350, nl: ['komkommer', 'komkommers'], en: ['cucumber', 'cucumbers'], fr: ['concombre', 'concombres'] },
  ui: { size: 100, nl: ['ui', 'uien'], en: ['onion', 'onions'], fr: ['oignon', 'oignons'] },
  avocado: { size: 140, nl: ['avocado', 'avocado’s'], en: ['avocado', 'avocados'], fr: ['avocat', 'avocats'] },
  zoeteAardappel: { size: 250, nl: ['zoete aardappel', 'zoete aardappelen'], en: ['sweet potato', 'sweet potatoes'], fr: ['patate douce', 'patates douces'] },
  citroen: { size: 40, nl: ['citroen', 'citroenen'], en: ['lemon', 'lemons'], fr: ['citron', 'citrons'] },
  tomatenblokjes: { size: 400, nl: ['blik tomatenblokjes', 'blikken tomatenblokjes'], en: ['tin of chopped tomatoes', 'tins of chopped tomatoes'], fr: ['boîte de tomates concassées', 'boîtes de tomates concassées'] },
  kokosmelk: { size: 400, nl: ['blik lichte kokosmelk', 'blikken lichte kokosmelk'], en: ['tin of light coconut milk', 'tins of light coconut milk'], fr: ['boîte de lait de coco allégé', 'boîtes de lait de coco allégé'] },
  mais: { size: 140, nl: ['blikje mais', 'blikjes mais'], en: ['small tin of sweetcorn', 'small tins of sweetcorn'], fr: ['petite boîte de maïs', 'petites boîtes de maïs'] },
  tonijn: { size: 110, nl: ['blikje tonijn', 'blikjes tonijn'], en: ['tin of tuna', 'tins of tuna'], fr: ['boîte de thon', 'boîtes de thon'] },
  kikkererwten: beans('kikkererwten', 'chickpeas', 'pois chiches'),
  zwartebonen: beans('zwarte bonen', 'black beans', 'haricots noirs'),
  kidneybonen: beans('kidneybonen', 'kidney beans', 'haricots rouges'),
  wittebonen: beans('witte bonen', 'white beans', 'haricots blancs'),
  linzen: beans('linzen', 'lentils', 'lentilles'),
};

/** Hier gaat telkens een lepel van af. De meeste mensen hebben het nog staan. */
export const PANTRY: FoodId[] = [
  'pindakaas', 'amandelpasta', 'zonnebloempasta', 'honing', 'ahornsiroop', 'olijfolie', 'zonnebloemolie', 'sojasaus', 'tamari', 'kerrie', 'komijn',
];
