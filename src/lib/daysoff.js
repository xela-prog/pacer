// What can be done with one weekday on the calendar, as database changes.
import { addDays, weekdayOf, weekStart } from './dates.js';
import { insertRows, updateRow, deleteRow, applyChange } from './changes.js';
import { settingsOf, isOff, plan } from './planner.js';

export const MAX_OFF = 3;
const offInWeek = (settings, monday) => Array.from({ length: 7 }, (unused, i) => addDays(monday, i))
  .filter(date => isOff(settings, date)).length;

export function dayChoices(data, monday, weekday) {
  const settings = settingsOf(data);
  const profile = data.profiles[0];
  const date = addDays(monday, weekday);
  const ever = settings.daysOff.includes(weekday);
  const on = isOff(settings, date);
  const full = offInWeek(settings, monday) >= MAX_OFF;

  const except = off => insertRows('day_exceptions', { user_id: profile.id, day: date, is_off: off });
  const clear = day => deleteRow('day_exceptions', day);
  const weekly = days => updateRow('profiles', profile.id, { days_off: days });
  const sameDay = data.day_exceptions.filter(row => weekdayOf(row.day) === weekday);

  const once = { label: 'This week', steps: [ever ? clear(date) : except(true)], warns: true };
  const forever = { label: 'Forever', steps: [weekly([...settings.daysOff, weekday].sort()), ...sameDay.map(row => clear(row.day))], warns: true };
  const dropWeek = { label: 'Remove for this week', steps: [ever ? except(false) : clear(date)], remove: true };
  const dropEver = { label: 'Remove forever', remove: true,
    steps: [weekly(settings.daysOff.filter(day => day !== weekday)), ...sameDay.filter(row => !row.is_off).map(row => clear(row.day))] };

  let items;
  if (on) items = ever ? [dropWeek, dropEver] : [{ ...forever, label: 'Make it forever' }, dropWeek];
  else if (full) items = ever ? [dropEver] : [];
  else items = ever ? [once, forever, dropEver].filter(item => item !== forever) : [once, forever];

  // the database allows at most three weekly days, and no week may have more than three
  const weeks = [monday, ...data.day_exceptions.map(row => weekStart(row.day))].filter(week => week >= monday);
  items = items.filter(item => {
    if (item.remove) return true;
    const after = settingsOf(applyChange(data, item.steps));
    return after.daysOff.length <= MAX_OFF && weeks.every(week => offInWeek(after, week) <= MAX_OFF);
  });

  return { date, on, ever, locked: !on && !ever && full, items };
}

// minutes of study that would no longer fit anywhere
export function lostBy(data, steps, today, now) {
  return Math.max(0, plan(applyChange(data, steps), today, now).lostMinutes - plan(data, today, now).lostMinutes);
}
