import { useEffect, useState } from 'react';
import { ANDROID } from './native';

export const SITE = 'https://lukasgys.github.io/summer_body/';
export const APK = 'https://github.com/lukasgys/summer_body/releases/latest/download/summer-body.apk';
const PAUSE = 10 * 60_000;

/** Het wifinetwerk van een hotel antwoordt soms met een eigen pagina. Wat we niet herkennen, tellen we niet. */
export function isNewer(answer: string, own: number): boolean {
  const match = answer.match(/^\s*\{\s*"nummer"\s*:\s*(\d{1,9})\s*[,}]/);
  return match !== null && Number(match[1]) > own;
}

/** Kijkt bij het openen of er een nieuwere app is. Zonder internet weten we het niet, en dan mag je gewoon trainen. */
export function useUpdate(): boolean {
  const [needed, setNeeded] = useState(false);
  useEffect(() => {
    // In Google Play regelt de winkel de updates, dus daar staat dit uit.
    if (!ANDROID || __STORE__) return;
    let last = -PAUSE;
    const look = async () => {
      if (document.hidden || performance.now() - last < PAUSE) return;
      last = performance.now();
      try {
        const answer = await fetch(`${SITE}versie.json`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
        if (answer.ok && isNewer(await answer.text(), __BUILD__)) setNeeded(true);
      } catch {
        last = -PAUSE;
      }
    };
    look();
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, []);
  return needed;
}
