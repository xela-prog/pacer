// The study log: what was planned on a day and what you did about it.
// A row is 'missed' from the moment it is planned until you finish it.
import { addDays, toHours, toTime, weekStart } from './dates.js';
import { insertRows, updateRow, deleteRow, newId } from './changes.js';

const newRow = (session, status) => ({
  id: newId(), course_id: session.courseId, topic_id: session.topicId, day: session.date,
  start_time: toTime(session.start), minutes: session.minutes, status
});

// Marks a planned session 'done' or 'cancelled'. Returns the change and its undo.
export function mark(data, session, status) {
  const row = data.study_log.find(item => item.day === session.date && toHours(item.start_time) === session.start);
  if (row) {
    const values = { status, course_id: session.courseId, topic_id: session.topicId, minutes: session.minutes };
    const before = Object.fromEntries(Object.keys(values).map(key => [key, row[key]]));
    return { steps: [updateRow('study_log', row.id, values)], undo: [updateRow('study_log', row.id, before)] };
  }
  const added = newRow(session, status);
  return { steps: [insertRows('study_log', added)], undo: [deleteRow('study_log', added.id)] };
}

// The steps that make today's written-down sessions match today's plan.
export function recordToday(data, sessions, today) {
  const name = x => [x.courseId, x.topicId, x.start, x.minutes].join();
  const wanted = sessions.filter(x => x.date === today && !x.done);
  const rows = data.study_log.filter(row => row.day === today && row.status === 'missed')
    .map(row => ({ id: row.id, key: name({ courseId: row.course_id, topicId: row.topic_id, start: toHours(row.start_time), minutes: row.minutes }) }));
  const stale = rows.filter(row => !wanted.some(x => name(x) === row.key));
  const added = wanted.filter(x => !rows.some(row => row.key === name(x)));
  return [
    ...stale.map(row => deleteRow('study_log', row.id)),
    ...(added.length ? [insertRows('study_log', added.map(x => newRow(x, 'missed')))] : [])
  ];
}

// Four weeks of history, Monday first, for the consistency grid.
export function consistency(data, today) {
  let done = 0, planned = 0, streak = 0;
  const start = addDays(weekStart(today), -21);
  const days = Array.from({ length: 28 }, (unused, i) => {
    const date = addDays(start, i);
    const rows = date > today ? [] : data.study_log.filter(row => row.day === date && row.status !== 'cancelled');
    const did = rows.filter(row => row.status === 'done').length;
    done += did;
    planned += rows.length;
    if (rows.length && did === rows.length) streak += 1;
    else if (rows.length && date < today) streak = 0;
    const state = !rows.length ? 'none' : did === rows.length ? 'all' : did ? 'some' : date < today ? 'missed' : 'none';
    return { date, state };
  });
  return { days, done, planned, streak };
}
