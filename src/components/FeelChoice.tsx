import { t } from '../i18n';
import { MAX_LEVEL, MIN_LEVEL, nextLevel } from '../lib/level';
import type { Completion, Feel } from '../lib/types';
import { useStore } from '../store';

/** Vraagt na een training hoe zwaar ze was. De volgende keer past het aantal herhalingen zich aan. */
export function FeelChoice({ completion }: { completion: Completion }) {
  const { setFeel } = useStore();
  const { week, day, kind, feel, level = 0 } = completion;
  if (kind === 'sunday' || completion.short) return null;
  const options: [Feel, string][] = [['easy', t('Te makkelijk')], ['good', t('Goed')], ['hard', t('Te zwaar')]];
  const next = nextLevel(completion);
  const answer =
    feel === 'good' ? t('Mooi. De volgende keer blijft het aantal gelijk.')
      : next > level ? t('Genoteerd. De volgende keer doe je er iets meer.')
        : next < level ? t('Genoteerd. De volgende keer doe je er minder.')
          : next === MAX_LEVEL ? t('Je zit op het hoogste niveau. Ga trager voor meer uitdaging.')
            : next === MIN_LEVEL ? t('Je zit op het lichtste niveau. Kies bij “Te zwaar?” de makkelijkere versie.') : '';
  return (
    <div className="feel" role="group" aria-labelledby="gevoel">
      <h3 id="gevoel">{t('Hoe zwaar was deze training?')}</h3>
      <div>
        {options.map(([key, name]) => <button key={key} className="btn small" aria-pressed={feel === key} onClick={() => setFeel(week, day, key)}>{name}</button>)}
      </div>
      <p role="status">{feel && answer}</p>
    </div>
  );
}
