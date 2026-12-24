import test from 'node:test';
import assert from 'node:assert/strict';
import { curve, readiness, cramReadiness, readinessChanges } from '../src/lib/readiness.js';
import { plan } from '../src/lib/planner.js';

const today = '2027-01-04';
const make = (level = 'shaky') => ({
  profiles: [{ id: 'u', study_from: '16:00', study_to: '22:00', days_off: [], review_day: true }],
  courses: [{ id: 'c', name: 'Database' }],
  topics: [{ id: 'a', course_id: 'c', name: 'Joins', level }, { id: 'b', course_id: 'c', name: 'Indexes', level }],
  assessments: [{ id: 'x', course_id: 'c', kind: 'exam', due_date: '2027-01-14', created_at: today }],
  events: [], day_exceptions: [], study_log: []
});
const score = data => readiness(data, plan(data, today, 0).sessions, data.assessments[0], today);

test('a higher comfort level scores higher', () => {
  const [lost, shaky, okay, solid] = ['lost', 'shaky', 'okay', 'solid'].map(level => score(make(level)));
  assert.ok(lost < shaky && shaky < okay && okay < solid, `${lost} ${shaky} ${okay} ${solid}`);
});

test('following the plan beats cramming', () => {
  const data = make('lost');
  const sessions = plan(data, today, 0).sessions;
  assert.ok(score(data) > cramReadiness(data, sessions, data.assessments[0], today));
});

test('the graph has one point a day and stays between 0 and 1', () => {
  const data = make();
  const points = curve(data, plan(data, today, 0).sessions, data.assessments[0], today);
  assert.equal(points.length, 11);
  assert.ok(points.every(value => value > 0 && value < 1));
});

test('a finished full review counts, although it is never rated', () => {
  const data = make();
  const done = [{ courseId: 'c', topicId: null, date: today, done: true }];
  assert.ok(readiness(data, done, data.assessments[0], today) > readiness(data, [], data.assessments[0], today));
});

test('changes list only the exams whose score moves', () => {
  const data = make();
  assert.deepEqual(readinessChanges(data, data, today, 0), []);
  const worse = { ...data, topics: data.topics.map(topic => ({ ...topic, level: 'lost' })) };
  const [row] = readinessChanges(data, worse, today, 0);
  assert.equal(row.name, 'Database');
  assert.ok(row.to < row.from);
});

test('a course without topics has no score', () => {
  const data = { ...make(), topics: [] };
  assert.equal(readiness(data, [], data.assessments[0], today), null);
});
