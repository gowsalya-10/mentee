export const MS_DAY = 86400000;

export const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const isSameDay = (a, b) => startOfDay(a).getTime() === startOfDay(b).getTime();

export const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export const fmtShort = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

export const fmtWeekday = (d) => new Date(d).toLocaleDateString(undefined, { weekday: 'short' });

export const fmtTime = (d) =>
  new Date(d).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export const fmtDateTime = (d) => `${fmtDate(d)}, ${fmtTime(d)}`;

const pad = (n) => String(n).padStart(2, '0');

/** ISO string -> value for <input type="datetime-local"> (local time). */
export const toInputValue = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}T${pad(x.getHours())}:${pad(x.getMinutes())}`;
};

/** <input type="datetime-local"> value -> ISO string. */
export const fromInputValue = (s) => new Date(s).toISOString();

/** "2 days left", "5 hours left", "Overdue by 1 day". */
export function countdown(due, now = new Date()) {
  const diff = new Date(due).getTime() - now.getTime();
  const abs = Math.abs(diff);
  const days = Math.floor(abs / MS_DAY);
  const hours = Math.floor(abs / 3600000);
  const mins = Math.max(1, Math.round(abs / 60000));
  let text;
  if (days >= 1) text = `${days} day${days > 1 ? 's' : ''}`;
  else if (hours >= 1) text = `${hours} hour${hours > 1 ? 's' : ''}`;
  else text = `${mins} min`;
  return diff >= 0 ? `${text} left` : `Overdue by ${text}`;
}

/** overdue | urgent (<24h) | soon (<3 days) | ok */
export function urgency(due, now = new Date()) {
  const diff = new Date(due).getTime() - now.getTime();
  if (diff < 0) return 'overdue';
  if (diff < MS_DAY) return 'urgent';
  if (diff < 3 * MS_DAY) return 'soon';
  return 'ok';
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
