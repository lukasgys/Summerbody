import { useState } from 'react';
import { locale, localize, midSentence, t, td } from '../i18n';
import { workouts } from '../data/workouts';
import { levelOf, repsAt } from '../lib/level';
import { currentWeek, DAYS, dateOf, fromDateKey, isDone, phases, schedule, sessions, streak, toDateKey } from '../lib/program';
import type { DayKey, Measurement } from '../lib/types';
import { useStore } from '../store';

export function Progress() {
  const { state, today, todayKey, toggleWorkout } = useStore();
  const { plan, completions } = state;
  const all = sessions(plan);
  const past = all.filter((s) => toDateKey(s.date) <= todayKey);
  const kept = past.filter((s) => isDone(completions, s.week, s.day)).length;
  const row = streak(plan, completions, today);
  const now = currentWeek(plan, today);

  const status = (week: number, day: DayKey) => {
    const key = toDateKey(dateOf(plan, week, day));
    if (isDone(completions, week, day)) return 'done';
    if (!schedule(plan, week)[day].planned || key < plan.startDate) return 'rest';
    return key < todayKey ? 'missed' : 'planned';
  };
  const STATUS = { done: 'gedaan', rest: 'rust', missed: 'gemist', planned: 'gepland' };

  return (
    <div className="page">
      <h1>{t('Voortgang')}</h1>
      <p className="lead">
        {completions.length === 0
          ? t('Je eerste training verschijnt hier zodra ze klaar is.')
          : row > 1
            ? t('Je deed {n} van de {total} geplande trainingen tot nu toe, waarvan {row} op rij.', { n: kept, total: past.length, row })
            : t('Je deed {n} van de {total} geplande trainingen tot nu toe.', { n: kept, total: past.length })}
      </p>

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

      <Levels />
      <Measurements />
    </div>
  );
}

/** Per training één oefening die veranderde: het aantal van de eerste keer naast dat van de volgende keer. */
function Levels() {
  const { state } = useStore();
  const rows = DAYS.map((d) => d.key).filter((kind) => kind !== 'sunday').flatMap((kind) => {
    const first = state.completions.filter((c) => c.kind === kind).sort((a, b) => a.date.localeCompare(b.date))[0];
    if (!first) return [];
    const rows = workouts[kind].exercises.map((e) => ({ kind, name: e.name, from: repsAt(e, kind, first.level ?? 0), now: repsAt(e, kind, levelOf(state, kind)) }));
    return [rows.find((r) => r.from !== r.now) ?? rows[0]];
  });
  return (
    <section aria-labelledby="niveau">
      <h2 id="niveau">{t('Jouw niveau')}</h2>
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
