import { LANGS, t, type Lang } from '../i18n';
import { useStore } from '../store';
import { Choice } from './fields';

export function LanguageChoice() {
  const { state, update } = useStore();
  return <Choice<Lang> legend={t('Taal')} value={state.lang} options={LANGS} onChange={(lang) => update({ lang })} />;
}

/** Kleine taalkeuze voor schermen die je ziet voor de app is ingesteld. */
export function LanguageSwitch() {
  const { state, update } = useStore();
  return (
    <div className="lang-switch" role="group" aria-label={t('Taal')}>
      {LANGS.map((l) => (
        <button key={l.key} type="button" lang={l.key} aria-pressed={state.lang === l.key} onClick={() => update({ lang: l.key })}>{l.name}</button>
      ))}
    </div>
  );
}
