import React, { useState } from 'react';
import { MAX_REMINDER_TIMES } from '../push';
import { useLang } from '../i18n';

// Times are stored as 24h "HH:MM" but always shown and picked in 12-hour AM/PM,
// in Spanish as well as English.

export function formatTime12(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

function to24(hour12, minute, period) {
  let h = Number(hour12) % 12;
  if (period === 'PM') h += 12;
  return `${String(h).padStart(2, '0')}:${minute}`;
}

const HOURS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const MINUTES = ['00', '15', '30', '45'];

function ReminderTimes({ times, onChange, busy }) {
  const { t } = useLang();
  const [adding, setAdding] = useState(false);
  const [hour, setHour] = useState('8');
  const [minute, setMinute] = useState('00');
  const [period, setPeriod] = useState('PM');
  const [note, setNote] = useState('');

  const sorted = [...times].sort();

  const handleAdd = () => {
    const time = to24(hour, minute, period);
    if (times.includes(time)) {
      setNote(t('times.duplicate', { time: formatTime12(time) }));
      return;
    }
    setNote('');
    setAdding(false);
    onChange([...times, time].sort());
  };

  const handleRemove = (time) => {
    onChange(times.filter((x) => x !== time));
  };

  return (
    <div className={`rt ${busy ? 'busy' : ''}`}>
      <div className="rt-list">
        {sorted.map((time) => (
          <span key={time} className="rt-chip">
            {formatTime12(time)}
            {times.length > 1 && (
              <button type="button" className="rt-remove" aria-label={t('times.remove', { time: formatTime12(time) })} onClick={() => handleRemove(time)}>&times;</button>
            )}
          </span>
        ))}
      </div>

      {adding ? (
        <div className="rt-picker">
          <select aria-label={t('times.hour')} value={hour} onChange={(e) => setHour(e.target.value)}>
            {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
          <span className="rt-colon">:</span>
          <select aria-label={t('times.minute')} value={minute} onChange={(e) => setMinute(e.target.value)}>
            {MINUTES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <select aria-label={t('times.period')} value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
          <button type="button" className="rt-save" onClick={handleAdd}>{t('times.addButton')}</button>
          <button type="button" className="rt-cancel" onClick={() => { setAdding(false); setNote(''); }}>{t('times.cancel')}</button>
        </div>
      ) : times.length < MAX_REMINDER_TIMES ? (
        <button type="button" className="rt-add" onClick={() => setAdding(true)}>{t('times.add')}</button>
      ) : (
        <p className="rt-note">{t('times.limit', { max: MAX_REMINDER_TIMES })}</p>
      )}
      {note && <p className="rt-note">{note}</p>}
    </div>
  );
}

export default ReminderTimes;
