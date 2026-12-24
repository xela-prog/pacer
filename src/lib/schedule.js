// Rules for courses and the calendar. No database or page code here, so it is easy to test.
import { addDays, toHours } from './dates.js';

export const DAY_START = 8;
export const DAY_END = 22;
export const ASSESSMENTS = ['exam', 'test', 'quiz'];
export const LEVELS = [['lost', 'Lost'], ['shaky', 'Shaky'], ['okay', 'Okay'], ['solid', 'Solid']];

// course color -> [background, text]
export const COLORS = Object.fromEntries(['plum', 'amber', 'teal', 'rose', 'olive', 'slate']
  .map(name => [name, [`var(--${name}-bg)`, `var(--${name})`]])); // the shades are in styles/base.css

// the least used color, so courses stay easy to tell apart
export function nextColor(courses) {
  const used = name => courses.filter(course => course.color === name).length;
  return Object.keys(COLORS).sort((a, b) => used(a) - used(b))[0];
}

export function assessmentTitle(item, course) {
  return `${course?.name ?? ''} ${item.kind}${item.subject ? `: ${item.subject}` : ''}`.trim();
}

const times = row => ({
  start: row.start_time ? toHours(row.start_time) : 10,
  end: row.end_time ? toHours(row.end_time) : 12
});

// Everything on the calendar for the week starting on `monday`: one list per day.
export function weekBlocks(data, monday) {
  const course = id => data.courses.find(item => item.id === id);
  return Array.from({ length: 7 }, (unused, weekday) => {
    const date = addDays(monday, weekday);
    const weekly = data.events.filter(event => event.weekday === weekday).map(event => ({
      key: event.id, row: event, table: 'events', title: event.title, ...times(event),
      color: event.kind === 'class' ? course(event.course_id)?.color : null
    }));
    // tests come last so they are drawn on top of the class they happen in
    const tests = data.assessments.filter(item => item.due_date === date).map(item => ({
      key: item.id, row: item, table: 'assessments', title: assessmentTitle(item, course(item.course_id)),
      ...times(item), isTest: true
    }));
    return [...weekly, ...tests];
  });
}

const overlaps = (a, b) => a.start < b.end && a.end > b.start;

// Checks the add/edit form. Returns one message per field; {} means it can be saved.
export function checkBlock(data, form, todayDate) {
  const errors = {};
  const isTest = ASSESSMENTS.includes(form.kind);
  if ((isTest || form.kind === 'class') && !form.courseId) errors.courseId = 'Choose a course';
  if (form.kind === 'other' && !form.title.trim()) errors.title = 'Add a name';
  if (isTest && !form.date) errors.date = 'Pick a date';
  else if (isTest && !form.id && form.date < todayDate) errors.date = 'That date has passed';
  if (form.end <= form.start) errors.end = 'Must be after the start';
  if (Object.keys(errors).length) return errors;

  const course = id => data.courses.find(item => item.id === id);

  if (isTest) {
    const second = form.kind === 'exam' && data.assessments.some(item => item.id !== form.id
      && item.kind === 'exam' && item.course_id === form.courseId && item.due_date >= todayDate);
    if (second) return { kind: 'This course already has an exam' };
    const test = data.assessments.find(item => item.id !== form.id && item.due_date === form.date
      && overlaps(form, times(item)));
    if (test) return { end: `Overlaps with ${assessmentTitle(test, course(test.course_id))}` };
    // a test is fixed by the school, so it may sit on top of a class or a shift
    return {};
  }

  const event = data.events.find(item => item.id !== form.id && item.weekday === form.weekday
    && overlaps(form, times(item)));
  return event ? { end: `Overlaps with ${event.title}` } : {};
}
