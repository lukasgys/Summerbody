import { Flame, Share2 } from 'lucide-react';
import { useEffect, useState, type RefObject } from 'react';
import { Link } from 'react-router';
import { workouts } from '../data/workouts';
import { workOf } from '../data/muscles';
import { poses } from '../data/poses';
import { t, td } from '../i18n';
import { useReturn } from '../lib/back';
import { newLevels } from '../lib/climb';
import { play } from '../lib/sound';
import { LevelUp } from './LevelUp';
import type { Training } from '../lib/level';
import { newRecord, totals } from '../lib/log';
import { isCancel, shareText } from '../lib/native';
import { doneInWeek } from '../lib/program';
import { streakOf } from '../lib/streak';
import { freshTrophies } from '../lib/trophies';
import { trophyName } from '../pages/Trophies';
import { useStore } from '../store';
import { Medal } from './Medal';
import { FeelChoice } from './FeelChoice';
import { Figure } from './Figure';
import { Sea } from './Scene';

const RAYS = Array.from({ length: 18 }, (_, i) => {
  const a = (i * Math.PI) / 9, far = (turn: number) => `${195 + 900 * Math.cos(a + turn)} ${190 + 900 * Math.sin(a + turn)}`;
  return `M195 190L${far(-0.09)}L${far(0.09)}z`;
}).join('');

/** De zon staat hoog: wat je deed, en hoe het voelde. */
export function TrainingEnd({ week, training, heading, onMore }: { week: number; training: Training; heading: RefObject<HTMLHeadingElement>; onMore: () => void }) {
  const { state, today, todayKey } = useStore();
  const [copied, setCopied] = useState(false);
  const goBack = useReturn();
  const { id, kind, exercises, completion, short } = training;
  const row = streakOf(state, today).now;
  const credits = state.game.earned[id] ?? 0;
  const fresh = completion?.date === todayKey ? freshTrophies(state, today, id) : [];
  const { sets, reps, minutes } = totals(state.log[id], exercises, state.sets[id] ?? []);
  const record = newRecord(state, id, exercises);
  const title = td(workouts[kind].title);
  const [ups] = useState(() => (completion?.date === todayKey ? newLevels(state.ladder, id) : []));
  const [seen, setSeen] = useState(!ups.length);
  useEffect(() => play(ups.length || fresh.length ? 'level' : 'finish'), []);
  useEffect(() => { window.scrollTo(0, 0); heading.current?.focus(); }, [seen]);

  const share = async () => {
    const facts = [minutes > 0 && t('{n} min', { n: minutes }), t('{n} sets', { n: sets }), reps > 0 && t('{n} herhalingen', { n: reps })].filter(Boolean).join(', ');
    const best = record ? ` ${t('Nieuw record')}: ${td(record.name)}, ${record.now}${record.timed ? ' sec' : ''}.` : '';
    try {
      setCopied((await shareText(`${title}: ${facts}.${best} Summer Body`)) === 'copied');
    } catch (error) {
      if (!isCancel(error)) console.error('Delen lukte niet', error);
    }
  };

  if (!seen) return <LevelUp ups={ups} heading={heading} onDone={() => setSeen(true)} />;
  return (
    <main className="training-end">
      <div className="end-sky">
        <svg viewBox="0 0 390 430" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <path className="rays" d={RAYS} />
          <circle className="halo" cx="195" cy="190" r="150" /><circle className="halo" cx="195" cy="190" r="130" /><circle className="high-sun" cx="195" cy="190" r="112" />
          <Sea y={352} />
        </svg>
        <p className="hero-week">{t('{n} van {total} deze week', { n: doneInWeek(state.completions, state.plan, week), total: state.plan.trainingDays.length })}</p>
        <div className="hero-figure"><Figure pose={poses.cheer} name={exercises.find((e) => workOf(e.name).main.length)?.name} box="40 -8 120 142" floor={false} /></div>
      </div>
      <section>
        <h1 ref={heading} tabIndex={-1}>{t('Sterk gedaan')}</h1>
        {record ? (
          <p><strong>{t('Nieuw record')}:</strong> {record.timed ? t('{name}, {n} seconden in één set. Je beste was {old}.', { name: td(record.name), n: record.now, old: record.before }) : t('{name}, {n} in één set. Je beste was {old}.', { name: td(record.name), n: record.now, old: record.before })}</p>
        ) : <p>{t('{title} staat in je voortgang.', { title })}</p>}
        <dl className="stats">
          {minutes > 0 && <div><dt>{t('getraind')}</dt><dd>{t('{n} min', { n: minutes })}</dd></div>}
          <div><dt>{t('sets')}</dt><dd>{sets}</dd></div>
          {reps > 0 && <div><dt>{t('herhalingen')}</dt><dd>{reps}</dd></div>}
        </dl>
        <p className="reward"><Flame aria-hidden="true" /><strong>{t('+{n} credits', { n: credits })}</strong>{row > 0 && <span>{row === 1 ? t('1 dag op rij') : t('{n} dagen op rij', { n: row })}</span>}</p>
        {fresh.map((x) => (
          <Link key={x.series + x.tier} className="new-trophy" to="/trofeeen"><Medal tier={x.tier} goal={x.goal} got /><span>{t('Nieuwe trofee')}<strong>{trophyName(x)}</strong></span></Link>
        ))}
        {short && <button className="btn wide" onClick={onMore}>{t('Nog zin? Doe ook de rest')}</button>}
        {completion && <FeelChoice completion={completion} />}
        <div className="end-actions">
          <button className="btn primary big" onClick={() => goBack('/')}>{t('Klaar')}</button>
          <button className="btn big" aria-label={t('Deel je training')} onClick={share}><Share2 aria-hidden="true" /></button>
        </div>
        <p role="status">{copied && t('Tekst gekopieerd. Plak hem waar je wilt.')}</p>
      </section>
    </main>
  );
}
