import { foods, type FoodId } from '../data/foods';
import type { Recipe } from '../data/recipes';
import { PACKS } from '../data/shop';
import { getLang, locale } from '../i18n';
import { foodNames, recipeTexts } from '../i18n/food';

const ARTICLE = /^(le |la |les |l’)/;
/** 'de poulet', maar 'd’avocat' en 'd’huile'. Het Franse houmous en haricots krijgen gewoon 'de'. */
const de = (word: string) => (/^(?:[aeiouâéèêœ]|huile)/i.test(word) ? `d’${word}` : `de ${word}`);

export function foodName(id: FoodId): string {
  const lang = getLang();
  return lang === 'nl' ? foods[id].name : foodNames[id][lang][0];
}

export function foodShort(id: FoodId): string {
  const lang = getLang();
  return lang === 'nl' ? foods[id].short : foodNames[id][lang][1].replace(ARTICLE, '');
}

/** Eén en meer stuks, om op te zoeken: 'ei eieren'. */
export function foodForms(id: FoodId): string {
  const lang = getLang();
  return (lang === 'nl' ? foods[id].piece?.slice(1) : foodNames[id][lang].slice(2))?.join(' ') ?? '';
}

/** Vult de ingrediënten, of hun vervangers, in de naam en de bereiding van een gerecht in. */
export function dishText(recipe: Pick<Recipe, 'id' | 'name' | 'steps'>, used: Map<string, FoodId>): { name: string; steps: string[] } {
  const lang = getLang();
  const [name, ...steps] = lang === 'nl' ? [recipe.name, ...recipe.steps] : recipeTexts[recipe.id][lang];
  const fill = (text: string, article: boolean) => {
    // [ei: zin] staat er alleen als het ingrediënt niet vervangen is.
    const kept = text.replace(/\[(\w+):([^\]]*)\]/g, (_, key, part) => (used.get(key) === key ? part : ''));
    const filled = kept.replace(/\{(\w+)\}/g, (_, key) => {
      const id = used.get(key);
      if (!id) return '';
      return article && lang === 'fr' ? foodNames[id].fr[1] : foodShort(id);
    });
    const end = lang === 'fr' ? filled.replace(/ :/g, '\u00a0:') : filled;
    return end[0].toUpperCase() + end.slice(1);
  };
  return { name: fill(name, false), steps: steps.map((s) => fill(s, true)) };
}

/** '250 g rijst' of '1½ banaan', in de gekozen taal. */
export function describeFood(id: FoodId, amount: number): string {
  const lang = getLang();
  const { piece, unit } = foods[id];
  const name = foodName(id);
  if (!piece) return `${amount} ${unit ?? 'g'} ${lang === 'fr' ? de(name) : name}`;
  const [one, many] = lang === 'nl' ? [piece[1], piece[2]] : [foodNames[id][lang][2]!, foodNames[id][lang][3]!];
  const count = Math.round((amount / piece[0]) * 2) / 2;
  const whole = Math.floor(count);
  // Het Frans begint pas vanaf twee met het meervoud.
  const plural = lang === 'fr' ? count >= 2 : count > 1;
  return `${whole || ''}${count > whole ? '½' : ''} ${plural ? many : one}`;
}

const weight = (n: number, unit?: 'ml') => (n < 1000 ? `${n} ${unit ?? 'g'}` : `${(n / 1000).toLocaleString(locale(), { maximumFractionDigits: 2 })} ${unit ? 'l' : 'kg'}`);

/** Wat je ervan koopt: hele stuks en blikken, en ronde gewichten. Iets te weinig in één verpakking mag. */
export function buyFood(id: FoodId, amount: number): { text: string; detail?: string } {
  const lang = getLang();
  const pack = PACKS[id];
  const { piece, unit } = foods[id];
  if (pack) {
    const n = Math.max(1, Math.ceil(amount / pack.size - 0.1));
    return { text: `${n} ${pack[lang][n > 1 ? 1 : 0]}`, detail: piece ? describeFood(id, amount) : weight(amount, unit) };
  }
  if (piece) return { text: describeFood(id, Math.ceil(amount / piece[0] - 0.01) * piece[0]) };
  const step = amount > 200 ? 50 : amount > 50 ? 25 : 10;
  const round = Math.ceil(amount / step) * step;
  return { text: describeFood(id, round).replace(/^\d+ (g|ml)/, weight(round, unit)) };
}
