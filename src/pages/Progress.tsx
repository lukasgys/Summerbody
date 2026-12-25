import { PageHead } from '../components/Scene';
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Medal } from '../components/Medal';
import { locale, localize, midSentence, t, td } from '../i18n';
import { ExerciseThumb } from '../components/ExerciseGuide';
import { Rungs } from '../components/Rungs';
import { MuscleMap } from '../components/MuscleMap';
import { listOf } from '../components/Muscles';
import { LADDER, LINES, lineOf } from '../data/ladder';
import { LIBRARY } from '../data/variants';
import { workouts } from '../data/workouts';
import { isTimed, records, weekMuscles } from '../lib/log';
import { levelOf, repsAt } from '../lib/level';
import { bmiOf, bmiRange, GOALS } from '../lib/nutrition';
import { currentWeek, DAYS, dateOf, fromDateKey, isDone, phases, schedule, sessions, toDateKey } from '../lib/program';
import type { DayKey, Measurement } from '../lib/types';
import { earned, scores, SERIES } from '../lib/trophies';
import { useStore } from '../store';
import { LINE_NAME } from './Levels';

export function Progress() {
  const { state, today, todayKey, toggleWorkout } = useStore();
  const { plan, completions } = state;
  const all = sessions(plan);
  const past = all.filter((s) => toDateKey(s.date) <= todayKey);
  const kept = past.filter((s) => isDone(completions, s.week, s.day)).length;
  const now = currentWeek(plan, today);
  const won = earned(scores(state, today)), count = won.length;
  // Van elke reeks de hoogste, de mooiste achteraan.
  const mine = won.filter((x) => !won.some((y) => y.series === x.series && y.tier > x.tier)).sort((a, b) => a.tier - b.tier);

  const status = (week: number, day: DayKey) => {
    const key = toDateKey(dateOf(plan, week, day));
    if (isDone(completions, week, day)) return 'done';
    if (!schedule(plan, week)[day].planned || key < plan.startDate) return 'rest';
    return key < todayKey ? 'missed' : 'planned';
  };
  const STATUS = { done: 'gedaan', rest: 'rust', missed: 'gemist', planned: 'gepland' };

  return (
    <>
    <PageHead title={t('Voortgang')} />
    <div className="page">
      <p className="lead">
        {completions.length === 0
          ? t('Je eerste training verschijnt hier zodra ze klaar is.')
          : t('Je deed {n} van de {total} geplande trainingen tot nu toe.', { n: kept, total: past.length })}
      </p>
      {state.about && <About />}

      <Link className="trophy-link" to="/trofeeen">
        <span className="trophy-row">{mine.slice(-3).map((x) => <Medal key={x.series} tier={x.tier} goal={x.goal} got />)}{!mine.length && <Medal tier={0} goal={1} got={false} />}</span>
        <span><strong>{t('Trofeeën')}</strong><small>{t('{n} van {total} behaald', { n: count, total: SERIES.length * 4 })}</small></span><ChevronRight aria-hidden="true" />
      </Link>

      <Link className="levels-link" to="/levels">
        <span><strong>{t('Levels')}</strong><ChevronRight aria-hidden="true" /></span>
        <dl>{LINES.map((line) => <div key={line}><dt>{t(LINE_NAME[line])}</dt><dd><Rungs now={state.ladder.now[line]} top={state.ladder.top[line]} /><span className="sr-only">{t('Level {n}', { n: state.ladder.now[line] })}, {td(LADDER[line][state.ladder.now[line] - 1].name)}</span></dd></div>)}</dl>
      </Link>

      <WeekMuscles week={now} />
      <Records />

      <section aria-labelledby="kalender">
        <h2 id="kalender">{t('Je programma')}</h2>
        <p className="muted">{t('Tik op een dag om een training af te vinken of te heropenen.')}</p>
        <div className="calendar-wrap">
          <table className="calendar">
            <thead>
              <tr><th scope="col">{t('Week')}</th>{DAYS.map((d) => <th key={d.key} scope="col"><abbr title={d.name}>{d.short}</abbr></th>)}</tr>
            </thead>
            {phases(plan.totalWeeks).map((p) => (
              <tbody key={p.index}>
                <tr className="phase"><th colSpan={8} scope="rowgroup">{p.title}</th></tr>
                {Array.from({ length: p.to - p.from + 1 }, (_, i) => p.from + i).map((week) => (
                  <tr key={week} className={week === now ? 'now' : ''}>
                    <th scope="row">{week}</th>
                    {DAYS.map((d) => {
                      const s = status(week, d.key);
                      const future = toDateKey(dateOf(plan, week, d.key)) > todayKey;
                      return (
                        <td key={d.key}>
                          <button
                            className={`cell ${s}`}
                            disabled={s === 'rest' || (future && s !== 'done')}
                            aria-label={`${t('Week {week}', { week })}, ${midSentence(d.name)}: ${td(STATUS[s])}`}
                            onClick={() => toggleWorkout(week, d.key)}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        <ul className="legend">
          <li><i className="cell done" /> {t('gedaan')}</li><li><i className="cell missed" /> {t('gemist')}</li><li><i className="cell planned" /> {t('gepland')}</li>
        </ul>
      </section>

      <Growth />
      <Measurements />
    </div>
    </>
  );
}

const BMI_TEXT = {
  low: 'Voor volwassenen is 18,5 tot 25 een gezond gewicht. Jij zit eronder. Praat er eens over met je huisarts.',
  healthy: 'Voor volwassenen is 18,5 tot 25 een gezond gewicht. Daar zit jij tussen.',
  high: 'Voor volwassenen is 18,5 tot 25 een gezond gewicht. Jij zit erboven.',
} as const;

/** Je doel en je BMI. De BMI volgt je laatste gewicht. */
function About() {
  const { profile } = useStore().state;
  const range = bmiRange(profile);
  return (
    <section aria-labelledby="over-jou">
      <h2 id="over-jou">{t('Over jou')}</h2>
      <dl className="compare">
        <div><dt>{t('Je doel')}</dt><dd><strong>{GOALS.find((g) => g.key === profile.goal)!.name}</strong></dd></div>
        <div><dt>{t('BMI')}</dt><dd><strong>{bmiOf(profile).toLocaleString(locale(), { minimumFractionDigits: 1 })}</strong></dd></div>
      </dl>
      <p className="muted">{range ? t(BMI_TEXT[range]) : t('Ben je jonger dan 18, dan hangt een gezonde BMI af van je leeftijd. Je huisarts kan je meer vertellen.')}</p>
      <p className="muted">{t('Je BMI kan misleidend zijn. Spieren zijn zwaarder dan vet van dezelfde grootte, dus met veel spiermassa komt hij te hoog uit.')}</p>
    </section>
  );
}

/** Oranje: al goed getraind deze week. Geel: hielp mee. */
function WeekMuscles({ week }: { week: number }) {
  const { state } = useStore();
  const { main, help, later } = weekMuscles(state, week);
  return (
    <section aria-labelledby="spieren">
      <h2 id="spieren">{t('Je spieren deze week')}</h2>
      <div className="week-muscles">
        <figure className="map-card"><MuscleMap main={main} help={help} /><figcaption><span>{t('Voorkant')}</span><span>{t('Achterkant')}</span></figcaption></figure>
        <dl>
          <div><dt><i className="dot main" aria-hidden="true" />{t('Getraind')}</dt><dd>{main.length ? listOf(main) : t('Nog niets deze week')}</dd></div>
          {help.length > 0 && <div><dt><i className="dot help" aria-hidden="true" />{t('Hielp mee')}</dt><dd>{listOf(help)}</dd></div>}
          {later.length > 0 && <div><dt><i className="dot" aria-hidden="true" />{t('Komt nog')}</dt><dd>{listOf(later)}</dd></div>}
        </dl>
      </div>
    </section>
  );
}

function Records() {
  const list = records(useStore().state);
  const [all, setAll] = useState(false);
  if (!list.length) return null;
  return (
    <section aria-labelledby="records">
      <h2 id="records">{t('Je records')}</h2>
      <p className="muted">{t('Je beste set per oefening.')}</p>
      <ul className="records">
        {(all ? list : list.slice(0, 5)).map((r) => (
          <li key={r.name}><ExerciseThumb name={r.name} /><span>{td(r.name)}<small>{fromDateKey(r.date).toLocaleDateString(locale(), { day: 'numeric', month: 'long' })}</small></span><strong>{r.best}{isTimed(LIBRARY[r.name].reps) && ' sec'}</strong></li>
        ))}
      </ul>
      {list.length > 5 && <button className="btn small" aria-expanded={all} onClick={() => setAll(!all)}>{all ? t('Toon minder') : t('Toon alle {n}', { n: list.length })}</button>}
    </section>
  );
}

/** Per training één oefening die veranderde: het aantal van de eerste keer naast dat van de volgende keer. */
function Growth() {
  const { state } = useStore();
  const rows = DAYS.map((d) => d.key).filter((kind) => kind !== 'sunday').flatMap((kind) => {
    const first = state.completions.filter((c) => c.kind === kind).sort((a, b) => a.date.localeCompare(b.date))[0];
    if (!first) return [];
    const rows = workouts[kind].exercises.filter((e) => !lineOf(e.name)).map((e) => ({ kind, name: e.name, from: repsAt(e, kind, first.level ?? 0), now: repsAt(e, kind, levelOf(state, kind)) }));
    return [rows.find((r) => r.from !== r.now) ?? rows[0]];
  });
  return (
    <section aria-labelledby="niveau">
      <h2 id="niveau">{t('Zo groei je')}</h2>
      <p className="muted">{rows.length ? t('Dit pas je aan door na een training te zeggen hoe zwaar ze was.') : t('Na je eerste training zie je hier hoeveel herhalingen je doet.')}</p>
      {rows.length > 0 && (
        <dl className="compare">
          {rows.map((r) => (
            <div key={r.kind}>
              <dt>{td(workouts[r.kind].title)}</dt>
              <dd><strong>{td(r.name)}: {td(r.now)}</strong>{r.from !== r.now && <span>{t('begonnen met {reps}', { reps: td(r.from) })}</span>}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

interface Field {
  key: 'weight' | 'waist' | 'chest';
  name: string;
  unit: string;
  min: number;
  max: number;
}
const FIELDS = localize([
  { key: 'weight', name: 'Gewicht', unit: 'kg', min: 30, max: 250 },
  { key: 'waist', name: 'Taille', unit: 'cm', min: 40, max: 200 },
  { key: 'chest', name: 'Borst', unit: 'cm', min: 50, max: 200 },
] as Field[], 'name');

function Measurements() {
  const { state, todayKey, addMeasurement } = useStore();
  const list = state.measurements;
  const [form, setForm] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const number = (key: string) => (form[key]?.trim() ? Number(form[key].replace(',', '.')) : undefined);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const m: Measurement = { ...list.find((x) => x.date === todayKey), date: todayKey };
    let any = false;
    for (const f of FIELDS) {
      const value = number(f.key);
      if (value) {
        m[f.key] = value;
        any = true;
      }
    }
    if (!any) return;
    addMeasurement(m);
    setForm({});
    setSaved(true);
  };

  return (
    <section aria-labelledby="metingen">
      <h2 id="metingen">{t('Metingen')}</h2>
      <WeightChart points={list.filter((m) => m.weight).map((m) => ({ date: m.date, value: m.weight! }))} />
      <dl className="compare">
        {FIELDS.map((f) => {
          const values = list.filter((m) => m[f.key]);
          const first = values[0]?.[f.key];
          const last = values.at(-1)?.[f.key];
          const diff = first && last ? last - first : 0;
          return (
            <div key={f.key}>
              <dt>{f.name}</dt>
              <dd>
                <strong>{last ? `${last.toLocaleString(locale())} ${f.unit}` : t('Nog niet gemeten')}</strong>
                {values.length > 1 && <span>{diff === 0 ? t('gelijk gebleven') : t('{diff} {unit} sinds de start', { diff: `${diff > 0 ? '+' : '−'}${Math.abs(diff).toLocaleString(locale(), { maximumFractionDigits: 1 })}`, unit: f.unit })}</span>}
              </dd>
            </div>
          );
        })}
      </dl>
      <form className="measure-form" onSubmit={submit}>
        <h3>{t('Meting van vandaag')}</h3>
        {FIELDS.map((f) => (
          <label key={f.key}>
            {f.name} ({f.unit})
            <input
              type="number" inputMode="decimal" step="0.1" min={f.min} max={f.max}
              value={form[f.key] ?? ''}
              onChange={(e) => { setSaved(false); setForm({ ...form, [f.key]: e.target.value }); }}
            />
          </label>
        ))}
        <button className="btn primary" disabled={!FIELDS.some((f) => number(f.key))}>{t('Bewaar meting')}</button>
        <p role="status">{saved && t('Meting bewaard.')}</p>
      </form>
    </section>
  );
}

function WeightChart({ points }: { points: { date: string; value: number }[] }) {
  if (points.length < 2) return <p className="muted">{t('Vanaf je tweede gewichtsmeting zie je hier een grafiek.')}</p>;
  const w = 600, h = 200, left = 44, right = 56, top = 20, bottom = 30;
  const times = points.map((p) => fromDateKey(p.date).getTime());
  const values = points.map((p) => p.value);
  const low = Math.floor(Math.min(...values) - 0.5), high = Math.ceil(Math.max(...values) + 0.5);
  const x = (t: number) => left + ((t - times[0]) / (times.at(-1)! - times[0])) * (w - left - right);
  const y = (v: number) => top + ((high - v) / (high - low)) * (h - top - bottom);
  const label = (key: string) => fromDateKey(key).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const last = points.at(-1)!;
  return (
    <figure className="chart">
      <figcaption>{t('Gewicht in kg')}</figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={t('Gewicht van {a} naar {b} kg tussen {from} en {to}', { a: points[0].value.toLocaleString(locale()), b: last.value.toLocaleString(locale()), from: label(points[0].date), to: label(last.date) })}>
        {[low, (low + high) / 2, high].map((v) => (
          <g key={v}><line x1={left} x2={w - right} y1={y(v)} y2={y(v)} /><text x={left - 8} y={y(v) + 5} textAnchor="end">{v.toLocaleString(locale())}</text></g>
        ))}
        <polyline points={points.map((p, i) => `${x(times[i])},${y(p.value)}`).join(' ')} />
        {points.map((p, i) => <circle key={p.date} cx={x(times[i])} cy={y(p.value)} r="5"><title>{label(p.date)}: {p.value.toLocaleString(locale())} kg</title></circle>)}
        <text className="value" x={x(times.at(-1)!) + 12} y={y(last.value) + 5}>{last.value.toLocaleString(locale())}</text>
        <text x={left} y={h - 6}>{label(points[0].date)}</text>
        <text x={w - right} y={h - 6} textAnchor="end">{label(last.date)}</text>
      </svg>
    </figure>
  );
}
