import { DAYS, isFinished } from './program';
import { t } from '../i18n';
import type { Plan, Theme } from './types';

/** Alleen waar in de build voor Android. In de webversie valt al deze code weg. */
export const ANDROID = import.meta.env.MODE === 'android';

/** Bewaart een tekstbestand. Android heeft geen downloads vanuit een app, dus daar opent het deelvenster. */
export async function saveFile(name: string, text: string): Promise<void> {
  if (ANDROID) {
    const { Directory, Encoding, Filesystem } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: name, files: [uri] });
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Geeft 'copied' terug als delen niet kan en de tekst op het klembord staat. */
export async function shareText(text: string): Promise<'shared' | 'copied'> {
  if (ANDROID) {
    const { Share } = await import('@capacitor/share');
    await Share.share({ text });
    return 'shared';
  }
  if (navigator.share) {
    await navigator.share({ text });
    return 'shared';
  }
  await navigator.clipboard.writeText(text);
  return 'copied';
}

export const isCancel = (error: unknown) => /abort|cancel/i.test(`${(error as Error)?.name} ${(error as Error)?.message}`);

/** Vraagt toestemming voor meldingen, alleen op het moment dat iemand een herinnering aanzet. */
export async function askNotifications(): Promise<boolean> {
  if (!ANDROID) return false;
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  return (await LocalNotifications.requestPermissions()).display === 'granted';
}

/** Zet de wekelijkse herinneringen gelijk met het schema. */
export async function syncReminders(time: string | null, plan: Plan, today: Date): Promise<void> {
  if (!ANDROID) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: DAYS.map((_, i) => ({ id: i + 1 })) });
    if (!time || isFinished(plan, today)) return;
    const [hour, minute] = time.split(':').map(Number);
    await LocalNotifications.schedule({
      notifications: plan.trainingDays.map((day) => {
        const index = DAYS.findIndex((d) => d.key === day);
        return {
          id: index + 1,
          title: t('Tijd om te trainen'),
          body: t('Je workout van vandaag staat klaar.'),
          // Capacitor telt vanaf zondag = 1.
          schedule: { on: { weekday: ((index + 1) % 7) + 1, hour, minute } },
        };
      }),
    });
  } catch (error) {
    console.error('Herinneringen instellen lukte niet', error);
  }
}

/** Donkere tekst in de statusbalk op de lichte weergave, en omgekeerd. */
export async function syncBars(theme: Theme): Promise<void> {
  if (!ANDROID) return;
  try {
    const { SystemBars, SystemBarsStyle } = await import('@capacitor/core');
    await SystemBars.setStyle({ style: theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light });
  } catch (error) {
    console.error('Statusbalk aanpassen lukte niet', error);
  }
}
