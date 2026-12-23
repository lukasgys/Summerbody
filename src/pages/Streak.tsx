import { ArrowLeft, Check, ChevronRight, Pause, Snowflake } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { PageHead } from '../components/Scene';
import { locale, t, td } from '../i18n';
import { useReturn } from '../lib/back';
import { addDays, DAYS, fromDateKey, mondayOf, toDateKey } from '../lib/program';
import { balance, FREEZE_PRICE, markOf, MAX_FREEZES, PER_EXERCISE, PER_TRAINING, rescue, RESCUE_DAYS, SICK_DAYS, sickUntil, streakOf } from '../lib/streak';
import { earned, scores, SERIES } from '../lib/trophies';
import { useStore } from '../store';

const LABEL = { done: 'gedaan', rest: 'rust', freeze: 'bevroren', pause: 'pauze', missed: 'gemist', open: 'gepland' };

/** Je reeks, je credits en wat je ermee kunt doen. */
export function Streak() {
  const { state, today, todayKey, buyFreeze, rescueStreak, setSick } = useStore();
  const goBack = useReturn();
  const [message, setMessage] = useState('');
  const { game } = state;
  const { now, best } = streakOf(state, today);
  const credits = balance(game);
  const broken = rescue(state, today);
  const sick = sickUntil(state, today);
  const mark = markOf(state, todayKey);
  const first = addDays(mondayOf(today), -14);
  const full = game.freezes >= MAX_FREEZES;

  return (
    <>
      <PageHead title={t('Je reeks')} />
      <div className="page narrow streak">
        <Link className="back" to="/" onClick={(e) => { e.preventDefault(); goBack('/'); }}><ArrowLeft aria-hidden="true" /> {t('Terug')}</Link>
        <section>
          <p className="streak-now"><strong>{now}</strong> {now === 1 ? t('dag op rij') : t('dagen op rij')}</p>
          <p>
            {sick ? t('Je reeks staat op pauze tot en met {date}. Word eerst beter.', { date: fromDateKey(sick).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' }) })
              : mark === 'open' ? (now > 0 ? t('Train vandaag om je reeks te houden. De korte versie telt ook.') : t('Train vandaag om een nieuwe reeks te beginnen. De korte versie telt ook.'))
                : mark === 'done' ? t('Vandaag is binnen. Goed gedaan.')
                  : mark === 'rest' ? (now > 0 ? t('Vandaag is een rustdag. Die telt gewoon mee.') : t('Vandaag is een rustdag. Je reeks begint bij je volgende training.')) : t('Je programma loopt nu niet. Je reeks blijft staan.')}
            {best > Math.max(1, now) && ` ${t('Je beste reeks is {n} dagen.', { n: best })}`}
          </p>
        </section>

        {broken && !sick && (
          <section className="notice rescue">
            <h2>{t('Je reeks van {n} dagen is gebroken', { n: broken.row })}</h2>
            <p>{t('Je kunt ze nog tot {n} dagen na een gemiste training redden. Of haal de training deze week in, dat is gratis.', { n: RESCUE_DAYS })}</p>
            {credits >= broken.price
              ? <button className="btn primary" onClick={() => { rescueStreak(); setMessage(t('Je reeks is gered.')); }}>{t('Red je reeks voor {n} credits', { n: broken.price })}</button>
              : <p><strong>{t('Dat kost {n} credits. Je hebt er {have}.', { n: broken.price, have: credits })}</strong></p>}
          </section>
        )}

        <section aria-labelledby="dagen">
          <h2 id="dagen">{t('De laatste drie weken')}</h2>
          <ol className="week-strip days">
            {Array.from({ length: 21 }, (_, i) => {
              const date = addDays(first, i), key = toDateKey(date);
              const what = key === todayKey ? mark : key < todayKey ? game.days[key] : undefined;
              return (
                <li key={key} className={`${what ?? 'later'} ${key === todayKey ? 'is-today' : ''}`} aria-current={key === todayKey ? 'date' : undefined}>
                  <span aria-hidden="true">{i < 7 ? DAYS[i].short : ''}</span>
                  <span className="mark" aria-hidden="true">{what === 'done' ? <Check /> : what === 'freeze' ? <Snowflake /> : what === 'pause' ? <Pause /> : null}</span>
                  <span className="sr-only">{date.toLocaleDateString(locale(), { day: 'numeric', month: 'long' })}{what && `: ${td(LABEL[what])}`}</span>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="credits">
          <div className="section-head"><h2 id="credits">{t('{n} credits', { n: credits })}</h2></div>
          <p className="muted">{t('Je verdient ze met trainen: {a} per afgewerkte oefening en {b} extra voor een hele training. Met geld kopen kan niet.', { a: PER_EXERCISE, b: PER_TRAINING })}</p>
          <div className="shop-row">
            <Snowflake aria-hidden="true" />
            <div>
              <h3>{t('Freeze')}</h3>
              <p>{game.freezes === 0 ? t('Redt je reeks vanzelf als je een training mist.') : t('Op voorraad: {n}. Een freeze redt je reeks vanzelf als je een training mist.', { n: game.freezes })}</p>
              {full ? <p className="muted">{t('Meer dan {n} kun je niet bewaren.', { n: MAX_FREEZES })}</p>
                : credits < FREEZE_PRICE && <p className="muted">{t('Nog {n} credits te gaan.', { n: FREEZE_PRICE - credits })}</p>}
            </div>
            <button className="btn small" disabled={full || credits < FREEZE_PRICE} aria-label={t('Koop een freeze voor {n} credits', { n: FREEZE_PRICE })} onClick={() => { buyFreeze(); setMessage(t('Je freeze ligt klaar.')); }}>{t('{n} credits', { n: FREEZE_PRICE })}</button>
          </div>
          <p role="status" className="status">{message}</p>
        </section>

        <section aria-labelledby="ziek">
          <h2 id="ziek">{t('Ziek of geblesseerd?')}</h2>
          <p>{sick ? t('Je krijgt nu ook geen herinneringen.') : t('Zet je reeks gratis op pauze, tot {n} dagen. Je krijgt dan ook geen herinneringen.', { n: SICK_DAYS })}</p>
          <button className="btn" onClick={() => { setSick(!sick); setMessage(''); }}>{sick ? t('Ik ben weer beter') : t('Pauzeer mijn reeks')}</button>
        </section>
        <Link className="row-link" to="/trofeeen">
          <span><strong>{t('Trofeeën')}</strong><small>{t('{n} van {total} behaald', { n: earned(scores(state, today)).length, total: SERIES.length * 4 })}</small></span><ChevronRight aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}
