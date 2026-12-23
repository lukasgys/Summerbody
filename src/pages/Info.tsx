import { Link } from 'react-router';
import { LanguageSwitch } from '../components/Language';
import { t } from '../i18n';
import { privacy, terms } from '../i18n/legal';
import { useReturn } from '../lib/back';
import { useStore } from '../store';

export function NotFound() {
  return (
    <div className="page narrow">
      <h1>{t('Deze pagina bestaat niet')}</h1>
      <p>{t('De link klopt niet of de pagina is verplaatst.')}</p>
      <Link className="btn primary" to="/">{t('Naar vandaag')}</Link>
    </div>
  );
}

const CONTACT = 'lukas.gys@hotmail.com';

function Legal({ texts }: { texts: typeof privacy }) {
  const { state } = useStore();
  const goBack = useReturn();
  const { title, blocks } = texts[state.lang];
  return (
    <article className="page narrow prose">
      <Link className="back" to="/settings" onClick={(e) => { e.preventDefault(); goBack('/settings'); }}>{t('Terug naar instellingen')}</Link>
      <h1>{title}</h1>
      <LanguageSwitch />
      {blocks.map((block, i) => {
        if ('h' in block) return <h2 key={i}>{block.h}</h2>;
        if ('ul' in block) return <ul key={i}>{block.ul.map((item) => <li key={item}>{item}</li>)}</ul>;
        const [before, after] = block.p.split('{mail}');
        return <p key={i}>{before}{after !== undefined && <><a href={`mailto:${CONTACT}`}>{CONTACT}</a>{after}</>}</p>;
      })}
    </article>
  );
}

export const Privacy = () => <Legal texts={privacy} />;
export const Terms = () => <Legal texts={terms} />;
