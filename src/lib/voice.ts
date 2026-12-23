import { tick } from '../components/RestTimer';
import { getLang } from '../i18n';

// Hier zelf bepaald, zodat de plugin helemaal uit de webversie valt.
const ANDROID = import.meta.env.MODE === 'android';

const TAG = { nl: 'nl-NL', en: 'en-GB', fr: 'fr-FR' };

/** Alleen een stem die op het toestel zelf staat: zo gaat er niets naar een server. */
const webVoice = () => window.speechSynthesis?.getVoices().filter((v) => v.localService && v.lang.toLowerCase().startsWith(getLang()))[0];
type Voice = typeof import('@capacitor-community/text-to-speech').TextToSpeech;
/** Geeft de plugin nooit zelf terug: een belofte ziet hem dan aan voor een andere belofte en loopt vast. */
async function withPlugin<T>(use: (tts: Voice) => Promise<T>): Promise<T | undefined> {
  if (!ANDROID) return undefined;
  const { TextToSpeech } = await import('@capacitor-community/text-to-speech');
  return use(TextToSpeech);
}

/** Of dit toestel een stem heeft in de gekozen taal. */
export async function hasVoice(): Promise<boolean> {
  try {
    if (ANDROID) return !!(await withPlugin((tts) => tts.isLanguageSupported({ lang: TAG[getLang()] })))?.supported;
    if (!window.speechSynthesis) return false;
    if (webVoice()) return true;
    // De browser laadt zijn stemmen pas na de eerste vraag.
    await new Promise((done) => { speechSynthesis.addEventListener('voiceschanged', done, { once: true }); setTimeout(done, 1500); });
    return !!webVoice();
  } catch {
    return false;
  }
}

/** Zegt iets hardop. Met `after` wacht het op wat er nog gezegd wordt, anders valt het in. */
export function say(text: string, after = false): void {
  if (ANDROID) {
    // Afgebroken worden door de volgende zin is geen fout.
    void withPlugin((tts) => tts.speak({ text, lang: TAG[getLang()], queueStrategy: after ? 1 : 0 })).catch(() => {});
    return;
  }
  const voice = webVoice();
  if (!voice) return;
  if (!after) speechSynthesis.cancel();
  const line = new SpeechSynthesisUtterance(text);
  line.voice = voice;
  line.lang = voice.lang;
  speechSynthesis.speak(line);
}

export function hush(): void {
  if (ANDROID) void withPlugin((tts) => tts.stop()).catch(() => {});
  else window.speechSynthesis?.cancel();
}

/** Telt een herhaling. Gaat het te snel om elk getal te zeggen, dan tikt hij en zegt hij elk vijfde getal. */
export function sayCount(n: number, interval: number, spoken: boolean, last: boolean): void {
  if (spoken && (interval >= 1000 || n % 5 === 0 || last)) say(String(n));
  else tick();
}
