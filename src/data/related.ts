import { localize } from '../i18n';
import type { FoodId } from './foods';

/**
 * Wie het ene niet lust, krijgt ook dit niet: hetzelfde product in een andere vorm,
 * of iets waar het in zit. Dit veld wordt ook voor zeldzame allergieën gebruikt, dus liever te streng.
 */
export const RELATED: Partial<Record<FoodId, FoodId[]>> = {
  havermout: ['havermoutGv', 'granola', 'haverdrink'],
  havermoutGv: ['havermout', 'granola', 'haverdrink'],
  brood: ['broodGv'],
  wrap: ['wrapMais'],
  pasta: ['pastaGv'],
  rijst: ['rijstwafel', 'rijstdrink', 'pastaGv'],
  mais: ['maiswafel', 'wrapMais', 'pastaGv'],
  melk: ['melkLv'],
  yoghurt: ['yoghurtLv', 'griekse', 'sojayoghurt', 'kokosyoghurt'],
  kaas: ['feta', 'mozzarella', 'huttenkase', 'pesto'],
  tomaat: ['tomatenblokjes'],
  kokosmelk: ['kokosyoghurt'],
  kikkererwten: ['hummus'],
  notenmix: ['amandelen', 'amandelpasta', 'granola', 'pesto'],
  amandelen: ['amandelpasta', 'notenmix', 'granola'],
  zonnebloempitten: ['zonnebloempasta'],
  honing: ['granola'],
  sojasaus: ['tamari'],
  tamari: ['sojasaus'],
};

/** Hele soorten, zodat niemand elk product apart moet opzoeken. */
export const GROUPS: { key: string; name: string; foods: FoodId[] }[] = localize<{ key: string; name: string; foods: FoodId[] }>([
  { key: 'vis', name: 'Alle vis', foods: ['zalm', 'kabeljauw', 'tonijn'] },
  { key: 'vlees', name: 'Alle vlees', foods: ['kip', 'kalkoen', 'rund', 'ham'] },
  { key: 'kaas', name: 'Alle kaas', foods: ['kaas', 'feta', 'mozzarella', 'huttenkase', 'pesto'] },
  { key: 'yoghurt', name: 'Alle yoghurt en kwark', foods: ['yoghurt', 'yoghurtLv', 'griekse', 'kwark', 'sojayoghurt', 'kokosyoghurt'] },
  { key: 'noten', name: 'Alle noten', foods: ['notenmix', 'amandelen', 'amandelpasta', 'granola', 'pesto', 'pindakaas'] },
  { key: 'pitten', name: 'Alle pitten', foods: ['pompoenpitten', 'zonnebloempitten', 'zonnebloempasta'] },
  { key: 'bonen', name: 'Alle bonen en linzen', foods: ['kikkererwten', 'zwartebonen', 'kidneybonen', 'wittebonen', 'linzen', 'hummus'] },
  { key: 'tomaat', name: 'Alle tomaat', foods: ['tomaat', 'tomatenblokjes'] },
  { key: 'kokos', name: 'Alle kokos', foods: ['kokosmelk', 'kokosyoghurt'] },
], 'name');

/** Andere woorden waarop mensen zoeken, in de drie talen. */
export const ALIASES: Partial<Record<FoodId, string>> = {
  boontjes: 'sperziebonen prinsessenboontjes haricots',
  champignons: 'paddenstoelen mushrooms',
  tomatenblokjes: 'tomatensaus passata',
  rund: 'rundvlees beef boeuf',
  ham: 'varkensvlees pork porc',
  notenmix: 'walnoten cashewnoten hazelnoten walnuts cashews hazelnuts noix noisettes',
  pindakaas: "pinda's peanuts cacahuetes",
  bessen: 'bosvruchten frambozen aardbeien berries raspberries strawberries framboises fraises',
  citroen: 'citroenen limoen lemon citron',
  sla: 'rucola lettuce salad salade laitue',
  huttenkase: 'cottage cheese',
  kerrie: 'curry',
  brood: 'boterham toast tartine',
  aardappel: 'patatten patates',
  ui: 'uien ajuin onions oignons',
  havermout: 'havervlokken muesli porridge',
};
