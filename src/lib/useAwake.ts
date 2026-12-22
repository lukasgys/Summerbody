import { useEffect } from 'react';
import { keepAwake } from './native';

/** Houdt het scherm aan zolang dit onderdeel in beeld is. */
export function useAwake() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const ask = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock?.request('screen');
        if (gone) void next?.release();
        else lock = next;
      } catch {
        // Niet elke browser laat dit toe; dan geldt gewoon de schermtijd van het toestel.
      }
    };
    void ask();
    void keepAwake(true);
    // De browser laat het scherm los zodra je de app verlaat, dus vraag het opnieuw.
    document.addEventListener('visibilitychange', ask);
    return () => {
      gone = true;
      document.removeEventListener('visibilitychange', ask);
      void lock?.release();
      void keepAwake(false);
    };
  }, []);
}
