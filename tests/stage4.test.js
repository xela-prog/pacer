import test from 'node:test';
import assert from 'node:assert/strict';
import { startTimer, secondsLeft, pauseTimer, resumeTimer, countdown } from '../src/lib/timer.js';
import { finishedTest, answerTest, sessionSoon } from '../src/lib/prompts.js';
import { sampleSteps } from '../src/lib/sample.js';
import { applyChange } from '../src/lib/changes.js';
import { plan } from '../src/lib/planner.js';

test('the timer pauses, resumes and formats', () => {
  let timer = startTimer({ minutes: 25 }, 0);
  timer = pauseTimer(timer, 60000);
  assert.equal(secondsLeft(timer, 999999), 1440);
  assert.equal(secondsLeft(resumeTimer(timer, 100000), 160000), 1380);
  assert.equal(countdown(1385), '23:05');
});

test('a finished test is asked about once, and a hard one adds time', () => {
  let data = { assessments: [{ id: 'x', course_id: 'c', due_date: '2027-01-04', end_time: '12:00', answered: false }],
    topics: [{ id: 't', course_id: 'c', level: 'okay' }], courses: [], events: [], study_log: [] };
  assert.equal(finishedTest(data, '2027-01-04', 11), undefined);
  const test_ = finishedTest(data, '2027-01-04', 13);
  data = applyChange(data, answerTest(data, test_, true).steps);
  assert.equal(data.topics[0].level, 'shaky');
  assert.equal(finishedTest(data, '2027-01-05', 13), undefined);
});

test('a reminder appears only inside its window', () => {
  const sessions = [{ date: '2027-01-04', start: 16, end: 16.75 }];
  assert.equal(sessionSoon(sessions, '2027-01-04', 15.5, 10), undefined);
  assert.ok(sessionSoon(sessions, '2027-01-04', 15.9, 10));
});

test('the sample week produces a plan', () => {
  const empty = { profiles: [{}], courses: [], topics: [], assessments: [], events: [], day_exceptions: [], study_log: [] };
  const data = applyChange(empty, sampleSteps('2027-01-04'));
  assert.equal(data.courses.length, 3);
  assert.ok(plan(data, '2027-01-04').sessions.length > 8);
});

test('name and username limits open again on the right day', async () => {
  const { nextChange, toISO } = await import('../src/lib/dates.js');
  const now = new Date('2027-02-01T12:00:00');
  assert.equal(nextChange(null, 1, now), null);
  assert.equal(toISO(nextChange('2027-01-31T12:00:00', 1, now)), '2027-02-28');
  assert.equal(toISO(nextChange('2027-01-15T12:00:00', 6, now)), '2027-07-15');
  assert.equal(nextChange('2026-07-01T12:00:00', 6, now), null);
});

test('the date picker shows whole weeks starting on Monday', async () => {
  const { monthDays, addMonths, weekdayOf } = await import('../src/lib/dates.js');
  const days = monthDays('2027-01-15');
  assert.equal(days[0], '2026-12-28');
  assert.equal(days.length, 42);
  assert.equal(weekdayOf(days[0]), 0);
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
});
