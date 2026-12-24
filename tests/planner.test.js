import test from 'node:test';
import assert from 'node:assert/strict';
import { plan, idealDays } from '../src/lib/planner.js';
import { mark, recordToday, consistency } from '../src/lib/log.js';
import { dayChoices, lostBy } from '../src/lib/daysoff.js';
import { applyChange } from '../src/lib/changes.js';
import { addDays } from '../src/lib/dates.js';

const today = '2027-01-04';   // a Monday
const base = () => ({
  profiles: [{ id: 'me', days_off: [], study_from: '16:00:00', study_to: '22:00:00', review_day: true }],
  courses: [{ id: 'c', name: 'Database' }],
  topics: [{ id: 'a', course_id: 'c', name: 'Joins', level: 'lost' }, { id: 'b', course_id: 'c', name: 'Indexes', level: 'solid' }],
  assessments: [{ id: 'x', course_id: 'c', kind: 'exam', due_date: '2027-01-18', start_time: '10:00', end_time: '12:00', created_at: `${today}T15:00:00` }],
  events: [], day_exceptions: [], study_log: []
});
const titled = (result, title) => result.sessions.filter(x => x.title === title);

test('levels set how many sessions and how long', () => {
  const result = plan(base(), today);
  assert.equal(titled(result, 'Joins').length, 4);
  assert.equal(titled(result, 'Indexes')[0].minutes, 25);
  assert.equal(titled(result, 'Full review')[0].date, '2027-01-17');
});

test('a solid topic is refreshed near the test', () => {
  assert.ok(idealDays(today, '2027-01-18', 'solid', 0)[0] >= '2027-01-14');
});

test('a later test gets topic sessions too', () => {
  const data = base();
  data.assessments.push({ ...data.assessments[0], id: 'y', kind: 'quiz', due_date: '2027-02-01' });
  const later = plan(data, today).sessions.filter(x => x.testId === 'y' && x.topicId);
  assert.ok(later.length >= 5);
  assert.ok(later.every(x => x.date > '2027-01-18'));
});

test('the plan does not slide as days pass, and missed work moves forward', () => {
  const data = base();
  const before = titled(plan(data, today), 'Joins').map(x => x.date);
  const next = titled(plan(data, addDays(today, 1)), 'Joins').map(x => x.date);
  assert.deepEqual(next.slice(1), before.slice(1));
  assert.ok(next[0] >= addDays(today, 1));
});

test('a done session is not planned again', () => {
  let data = base();
  const first = titled(plan(data, today), 'Joins')[0];
  data = applyChange(data, mark(data, first, 'done').steps);
  const result = plan(data, today);
  assert.equal(titled(result, 'Joins').length, 4);
  assert.equal(titled(result, 'Joins').filter(x => x.done).length, 1);
  assert.equal(result.progress.x.done, 1);
});

test('today stays put once written down, and recording settles', () => {
  let data = base();
  const sessions = plan(data, today, 15).sessions;
  data = applyChange(data, recordToday(data, sessions, today));
  const later = plan(data, today, 21);
  assert.deepEqual(later.sessions.filter(x => x.date === today).map(x => x.start), sessions.filter(x => x.date === today).map(x => x.start));
  assert.deepEqual(recordToday(data, later.sessions, today), []);
});

test('giving up a session moves it to another day', () => {
  let data = base();
  const first = plan(data, today).sessions.find(x => x.date === today);
  data = applyChange(data, mark(data, first, 'cancelled').steps);
  const same = plan(data, today).sessions.filter(x => x.topicId === first.topicId && x.date === today);
  assert.equal(same.length, 0);
});

test('days off are never used and no day passes 3 hours', () => {
  const data = base();
  data.profiles[0].days_off = [0, 1, 2];
  const result = plan(data, today);
  assert.ok(result.sessions.every(x => !['2027-01-04', '2027-01-05', '2027-01-06'].includes(x.date)));
  const perDay = {};
  result.sessions.forEach(x => { perDay[x.date] = (perDay[x.date] || 0) + x.minutes; });
  assert.ok(Object.values(perDay).every(minutes => minutes <= 180));
});

test('three days off locks the others, and lost time is reported', () => {
  const data = base();
  data.profiles[0].days_off = [0, 1, 2];
  assert.equal(dayChoices(data, today, 4).locked, true);
  const soon = base();
  soon.assessments[0].due_date = '2027-01-05';   // only today is left
  assert.ok(lostBy(soon, dayChoices(soon, today, 0).items[0].steps, today, 0) > 0);
});

test('consistency counts done against planned', () => {
  const data = base();
  data.study_log = [{ day: '2027-01-03', status: 'done' }, { day: '2027-01-02', status: 'missed' }];
  const result = consistency(data, today);
  assert.deepEqual([result.done, result.planned, result.streak, result.days.length], [1, 2, 1, 28]);
});

test('a lesson added late is spread over the time left, not crammed', () => {
  const lesson = (id, added) => ({ id, course_id: 'c', name: id, level: 'lost', created_at: added });
  const data = {
    profiles: [], day_exceptions: [], events: [], study_log: [], courses: [{ id: 'c', name: 'Database' }],
    topics: [lesson('late', '2026-12-24T12:00:00Z')],
    assessments: [{ id: 't', course_id: 'c', kind: 'exam', due_date: '2027-01-07', created_at: '2026-12-01T12:00:00Z' }]
  };
  const days = plan(data, '2026-12-24', 10).sessions.filter(s => s.topicId === 'late').map(s => s.date);
  assert.strictEqual(days.length, 4);
  assert.ok(days.at(-1) >= '2027-01-02', days.join());
});
