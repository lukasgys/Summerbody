import { sessions } from './program';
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

/** Android staat maar een beperkt aantal geplande meldingen toe. */
const MAX_REMINDERS = 60;

/** Zet een herinnering op elke komende trainingsdag, ook als een training verplaatst is. */
export async function syncReminders(time: string | null, plan: Plan, today: Date): Promise<void> {
  if (!ANDROID) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const { notifications: old } = await LocalNotifications.getPending();
    if (old.length) await LocalNotifications.cancel({ notifications: old.map(({ id }) => ({ id })) });
    if (!time) return;
    const [hour, minute] = time.split(':').map(Number);
    const moments = sessions(plan)
      .map(({ date }) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute))
      .filter((at) => at.getTime() > Math.max(Date.now(), today.getTime()))
      .slice(0, MAX_REMINDERS);
    if (!moments.length) return;
    await LocalNotifications.schedule({
      notifications: moments.map((at, i) => ({
        id: i + 1,
        title: t('Tijd om te trainen'),
        body: t('Je workout van vandaag staat klaar.'),
        schedule: { at, allowWhileIdle: true },
      })),
    });
  } catch (error) {
    console.error('Herinneringen instellen lukte niet', error);
  }
}

/** Houdt het scherm aan tijdens een training. */
export async function keepAwake(on: boolean): Promise<void> {
  if (!ANDROID) return;
  try {
    const { registerPlugin } = await import('@capacitor/core');
    await registerPlugin<{ set(options: { on: boolean }): Promise<void> }>('KeepAwake').set({ on });
  } catch (error) {
    console.error('Scherm aanhouden lukte niet', error);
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
