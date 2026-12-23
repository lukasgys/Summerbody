import type { Reminder } from './reminders';
import type { Theme } from './types';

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

let queue = Promise.resolve();

/** Vervangt alle geplande meldingen. Na elkaar, zodat twee snelle wijzigingen elkaar niet in de weg zitten. */
export function syncReminders(list: Reminder[]): void {
  if (!ANDROID) return;
  queue = queue.then(async () => {
    try {
      const { LocalNotifications } = await import('@capacitor/local-notifications');
      const { notifications: old } = await LocalNotifications.getPending();
      if (old.length) await LocalNotifications.cancel({ notifications: old.map(({ id }) => ({ id })) });
      if (!list.length) return;
      await LocalNotifications.schedule({ notifications: list.map(({ at, title, body }, i) => ({ id: i + 1, title, body, schedule: { at, allowWhileIdle: true } })) });
    } catch (error) {
      console.error('Herinneringen instellen lukte niet', error);
    }
  });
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
