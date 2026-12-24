// Dates are 'YYYY-MM-DD' strings and weekdays count from 0 = Monday.
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Noon avoids daylight saving moving a date to the day before.
export const toDate = text => new Date(`${text}T12:00:00`);
export const toISO = date => [date.getFullYear(), date.getMonth() + 1, date.getDate()]
  .map(part => String(part).padStart(2, '0')).join('-');
export const today = () => toISO(new Date());
export const weekdayOf = text => (toDate(text).getDay() + 6) % 7;

export function addDays(text, days) {
  const date = toDate(text);
  date.setDate(date.getDate() + days);
  return toISO(date);
}

export const weekStart = text => addDays(text, -weekdayOf(text));
export const shortDate = text => `${MONTHS[toDate(text).getMonth()]} ${toDate(text).getDate()}`;

// '13:30:00' <-> 13.5
export const toHours = time => Number(time.slice(0, 2)) + Number(time.slice(3, 5)) / 60;
export const toTime = hours => `${String(Math.floor(hours)).padStart(2, '0')}:${hours % 1 ? '30' : '00'}`;
export const clock = hours => {
  const minutes = Math.round(hours * 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
};
export const daysBetween = (from, to) => Math.round((toDate(to) - toDate(from)) / 864e5);
export const nowHours = () => new Date().getHours() + new Date().getMinutes() / 60;

// The date a limited value can be changed again, or null if it can be changed now.
export function nextChange(changedAt, months, now = new Date()) {
  if (!changedAt) return null;
  const date = new Date(changedAt);
  const day = date.getDate();
  date.setMonth(date.getMonth() + months);
  if (date.getDate() !== day) date.setDate(0);   // Jan 31 + 1 month is the end of February
  return date > now ? date : null;
}
export const longDate = date => date.toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' });

// Calendar helpers for the date picker.
export function addMonths(text, months) {
  const date = toDate(text);
  const day = date.getDate();
  date.setMonth(date.getMonth() + months);
  if (date.getDate() !== day) date.setDate(0);
  return toISO(date);
}
// six whole weeks, Monday first, so the picker keeps the same height every month
export function monthDays(text) {
  const first = `${text.slice(0, 7)}-01`;
  const start = addDays(first, -weekdayOf(first));
  return Array.from({ length: 42 }, (unused, i) => addDays(start, i));
}
export const longDay = text => toDate(text).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
export const monthName = text => toDate(text).toLocaleDateString('en-CA', { month: 'long', year: 'numeric' });
