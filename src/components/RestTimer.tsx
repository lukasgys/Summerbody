import { Plus, X } from 'lucide-react';
import { t } from '../i18n';
import { useEffect, useRef, useState } from 'react';
import { play } from '../lib/sound';

interface Props {
  seconds: number;
  next: string;
  onClose: () => void;
}

export function RestTimer({ seconds, next, onClose }: Props) {
  // Rekent met een eindtijd, zodat de timer ook klopt als het scherm even uit was.
  const [endsAt, setEndsAt] = useState(() => Date.now() + seconds * 1000);
  const [total, setTotal] = useState(seconds);
  const [now, setNow] = useState(() => Date.now());
  const signalled = useRef(false);

  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const done = left === 0;

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  useEffect(() => { if (left > 0 && left <= 3) play('count'); }, [left]);

  useEffect(() => {
    if (!done || signalled.current) return;
    signalled.current = true;
    play('go');
    const id = setTimeout(onClose, 4000);
    return () => clearTimeout(id);
  }, [done, onClose]);

  return (
    <div className={`timer ${done ? 'done' : ''}`} role="timer" aria-label={t('Rusttijd')}>
      <div className="timer-fill" style={{ transform: `scaleX(${Math.min(1, left / total)})` }} />
      <strong className="timer-time">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</strong>
      <p className="timer-next" aria-live="polite">{done ? t('Ga verder: {next}', { next }) : t('Rust. Daarna: {next}', { next })}</p>
      {!done && (
        <button className="icon-btn" aria-label={t('15 seconden extra rust')} title={t('15 seconden extra rust')} onClick={() => { setEndsAt(endsAt + 15_000); setTotal(total + 15); }}>
          <Plus aria-hidden="true" />
        </button>
      )}
      <button className="icon-btn" aria-label={t('Rust overslaan')} title={t('Rust overslaan')} onClick={onClose}>
        <X aria-hidden="true" />
      </button>
    </div>
  );
}
