import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, weekStart, weekdayOf, toHours, toTime } from '../src/lib/dates.js';
import { checkBlock, weekBlocks, nextColor } from '../src/lib/schedule.js';

const data = {
  courses: [{ id: 'db', name: 'Database', color: 'plum' }, { id: 'java', name: 'Java', color: 'amber' }],
  events: [{ id: 'c', course_id: 'db', kind: 'class', title: 'Database', weekday: 0, start_time: '09:00:00', end_time: '12:00:00' }],
  assessments: [{ id: 'x', course_id: 'db', kind: 'exam', due_date: '2027-01-11', start_time: '10:00:00', end_time: '12:00:00' }]
};
const form = over => ({ courseId: 'java', title: '', subject: '', kind: 'quiz', date: '2027-01-18', weekday: 0, start: 10, end: 11, ...over });
const check = over => checkBlock(data, form(over), '2027-01-04');

test('dates count from Monday and cross years', () => {
  assert.equal(weekdayOf('2027-01-04'), 0);
  assert.equal(weekStart('2027-01-03'), '2026-12-28');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(toTime(toHours('13:30:00')), '13:30');
});

test('a week holds weekly blocks and that week\'s tests', () => {
  const days = weekBlocks(data, '2027-01-11');
  assert.deepEqual(days[0].map(block => block.title), ['Database', 'Database exam']);
  assert.equal(weekBlocks(data, '2027-01-18')[0].length, 1);
});

test('tests only clash with other tests', () => {
  assert.match(check({ date: '2027-01-11' }).end, /Database exam/);
  assert.deepEqual(check({ date: '2027-01-18' }), {});   // during another course's class
});

test('bad input is rejected', () => {
  assert.ok(check({ courseId: '' }).courseId);
  assert.ok(check({ date: '2027-01-01' }).date);
  assert.ok(check({ end: 10 }).end);
  assert.ok(check({ courseId: 'db', kind: 'exam', date: '2027-02-01', start: 14, end: 15 }).kind);
  assert.match(check({ kind: 'work', weekday: 0, start: 11, end: 13 }).end, /Database/);
  assert.deepEqual(check({ kind: 'work', weekday: 1 }), {});
});

test('colors are shared out', () => assert.equal(nextColor(data.courses), 'teal'));
