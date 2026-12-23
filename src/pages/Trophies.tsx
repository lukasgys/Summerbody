import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { Medal } from '../components/Medal';
import { PageHead } from '../components/Scene';
import { locale, t, td, type Key } from '../i18n';
import { useLeave } from '../lib/back';
import { earned, nextTrophy, scores, SERIES, type SeriesId, type Trophy } from '../lib/trophies';
import { useStore } from '../store';

const TEXT: Record<SeriesId, { title: Key; how: Key; one: Key; many: Key }> = {
  trainings: { title: 'Trainingen', how: 'Elke training telt, ook de korte.', one: '1 training', many: '{n} trainingen' },
  streak: { title: 'Dagen op rij', how: 'Je langste reeks, rustdagen inbegrepen.', one: '1 dag op rij', many: '{n} dagen op rij' },
  reps: { title: 'Herhalingen', how: 'Alles wat je ooit invulde, samen.', one: '1 herhaling', many: '{n} herhalingen' },
  records: { title: 'Records', how: 'Telkens als je jezelf verbetert in een oefening.', one: '1 record verbeterd', many: '{n} records verbeterd' },
  weeks: { title: 'Volle weken', how: 'Een week waarin je alles deed wat gepland stond.', one: '1 volle week', many: '{n} volle weken' },
};
const TIER = ['brons', 'zilver', 'goud', 'zon'];

const amount = (id: SeriesId, n: number) => (n === 1 ? t(TEXT[id].one) : t(TEXT[id].many, { n: n.toLocaleString(locale()) }));
export const trophyName = ({ series, goal }: Pick<Trophy, 'series' | 'goal'>) => amount(series, goal);

/** Niets te koop: elke trofee komt van iets dat je echt gedaan hebt. */
export function Trophies() {
  const { state, today } = useStore();
  const goBack = useLeave();
  const score = scores(state, today);
  const next = nextTrophy(score);
  const total = SERIES.length * 4, got = earned(score).length;

  return (
    <>
      <PageHead title={t('Trofeeën')} />
      <div className="page narrow trophies">
        <Link className="back" to="/progress" onClick={(e) => { e.preventDefault(); goBack('/progress'); }}><ArrowLeft aria-hidden="true" /> {t('Terug')}</Link>
        {next ? (
          <section className="next-trophy">
            <Medal tier={next.tier} goal={next.goal} got={false} progress={next.now / next.goal} />
            <div>
              <p className="muted">{t('Het dichtst bij')}</p>
              <h2>{trophyName(next)}</h2>
              <p>{t('Je zit aan {n}. Nog {left} te gaan.', { n: next.now.toLocaleString(locale()), left: (next.goal - next.now).toLocaleString(locale()) })}</p>
            </div>
          </section>
        ) : <p className="lead">{t('Je hebt ze allemaal. Indrukwekkend.')}</p>}
        <p className="muted">{t('{n} van {total} behaald', { n: got, total })}</p>
        {SERIES.map(({ id, goals }) => {
          const open = goals.findIndex((g) => score[id] < g);
          return (
            <section key={id} aria-labelledby={`trofee-${id}`}>
              <div className="section-head"><h2 id={`trofee-${id}`}>{t(TEXT[id].title)}</h2><p><strong>{score[id].toLocaleString(locale())}</strong></p></div>
              <p className="muted">{t(TEXT[id].how)}</p>
              <ul className="medals">
                {goals.map((goal, tier) => (
                  <li key={goal}>
                    <Medal tier={tier} goal={goal} got={score[id] >= goal} progress={tier === open ? score[id] / goal : 0} />
                    <span className="sr-only">{amount(id, goal)}, {td(TIER[tier])}: {score[id] >= goal ? t('behaald') : t('nog niet behaald')}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
