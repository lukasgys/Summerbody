import { workOf } from '../data/muscles';
import { locale, t, td } from '../i18n';

/** "Schouders en triceps", in de gekozen taal. */
export function listOf(names: readonly string[]): string {
  const text = new Intl.ListFormat(locale()).format(names.map(td));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Welke spieren een oefening traint, met dezelfde kleuren als in de tekening. */
export function Muscles({ name, full = false }: { name: string; full?: boolean }) {
  const { main, help } = workOf(name);
  if (!main.length) return null;
  return (
    <span className="muscles">
      <span><i className="dot main" aria-hidden="true" /><span>{full && <small>{t('Werkt het hardst')}</small>}<strong>{listOf(main)}</strong></span></span>
      {help.length > 0 && <span><i className="dot help" aria-hidden="true" /><span>{full && <small>{t('Helpt mee')}</small>}{listOf(help)}</span></span>}
    </span>
  );
}
