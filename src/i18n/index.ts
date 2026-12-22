import { training } from './training';
import { ui } from './ui';

export type Lang = 'nl' | 'en' | 'fr';
export const LANGS: { key: Lang; name: string }[] = [
  { key: 'nl', name: 'Nederlands' },
  { key: 'en', name: 'English' },
  { key: 'fr', name: 'Français' },
];
export const isLang = (value: unknown): value is Lang => LANGS.some((l) => l.key === value);

/** De Nederlandse tekst is de sleutel, dus een tekst zonder vertaling geeft een fout bij het bouwen. */
export type Key = keyof typeof ui;
type Values = Record<string, string | number>;

let current: Lang = 'nl';
export const setLang = (lang: Lang) => void (current = lang);
export const getLang = () => current;

/** Kiest uit drie teksten. In het Frans hoort een vaste spatie voor : ; ? en !. */
export function pick(nl: string, en: string, fr: string): string {
  if (current === 'nl') return nl;
  return current === 'en' ? en : fr.replace(/ (?=[:;?!])/g, '\u00a0');
}

export function t(key: Key, values?: Values): string {
  const text = pick(key, ...ui[key]);
  return values ? text.replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match)) : text;
}

const data: Record<string, [string, string]> = { ...ui, ...training };

const shape = (text: string) => text.replace(/\d+/g, '#');
const REPS = new Map(Object.entries(training).filter(([nl]) => /^\d/.test(nl)).map(([nl, others]) => [shape(nl), others.map(shape)]));

/** Vertaalt een aantal dat aan iemands niveau is aangepast, zoals "9 herhalingen". */
function reps(text: string): string | undefined {
  const others = REPS.get(shape(text));
  if (!others) return undefined;
  const numbers = text.match(/\d+/g)!;
  const fill = (other: string) => { let i = 0; return other.replace(/#/g, () => numbers[i++]); };
  return pick(text, fill(others[0]), fill(others[1]));
}

/** Voor teksten uit de gegevens, zoals oefeningen. Een test controleert dat ze allemaal vertaald zijn. */
export const td = (text: string): string => (data[text] ? pick(text, ...data[text]) : (reps(text) ?? text));
export const isTranslated = (text: string) => Object.hasOwn(data, text) || REPS.has(shape(text));

/** Maakt van vaste lijsten lijsten die de gekozen taal volgen. */
export function localize<T extends object>(list: T[], ...fields: (keyof T)[]): T[] {
  return list.map((item) => {
    const copy = { ...item };
    for (const field of fields) {
      const text = item[field];
      if (typeof text === 'string') Object.defineProperty(copy, field, { enumerable: true, get: () => td(text) });
    }
    return copy;
  });
}

const LOCALES: Record<Lang, string> = { nl: 'nl-BE', en: 'en-GB', fr: 'fr-BE' };
export const locale = () => LOCALES[current];

/** Een dagnaam midden in een zin: alleen het Engels houdt de hoofdletter. */
export const midSentence = (day: string) => (current === 'en' ? day : day.toLowerCase());

/** De taal van het toestel, met Engels als die niet bestaat in de app. */
export function deviceLang(): Lang {
  const preferred = typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language]);
  return preferred.map((l) => l.slice(0, 2)).find(isLang) ?? 'en';
}
