import test from 'node:test';
import assert from 'node:assert/strict';
import { createSync } from '../src/lib/sync.js';
import { applyChange, insertRows, updateRow, deleteRow, newId } from '../src/lib/changes.js';

const empty = () => ({ courses: [], topics: [], assessments: [], events: [], study_log: [] });

test('deleting a course takes its topics with it', () => {
  const data = applyChange(empty(), [insertRows('courses', { id: 'c' }), insertRows('topics', { id: 't', course_id: 'c' })]);
  assert.equal(applyChange(data, [deleteRow('courses', 'c')]).topics.length, 0);
});

test('a change shows before it is saved', async () => {
  let view, finish;
  const sync = createSync({ load: async () => empty(), write: steps => new Promise(done => { finish = () => done(steps); }),
    onView: data => { view = data; }, onFail: () => assert.fail() });
  await sync.reload();
  const saving = sync.commit([insertRows('courses', { id: 'c', name: 'Java' })]);
  assert.equal(view.courses.length, 1);
  await new Promise(resolve => setImmediate(resolve));
  finish();
  await saving;
  assert.equal(view.courses.length, 1);
});

test('a failed change is rolled back and reported, later ones still save', async () => {
  let view;
  const failed = [];
  const sync = createSync({ load: async () => ({ ...empty(), topics: [{ id: 't', level: 'shaky' }] }),
    write: async steps => { if (steps[0].type === 'update') throw new Error('offline'); return steps; },
    onView: data => { view = data; }, onFail: steps => failed.push(steps) });
  await sync.reload();
  const first = sync.commit([updateRow('topics', 't', { level: 'lost' })]);
  assert.equal(view.topics[0].level, 'lost');
  await Promise.all([first, sync.commit([insertRows('courses', { id: 'c' })])]);
  assert.equal(view.topics[0].level, 'shaky');
  assert.equal(view.courses.length, 1);
  assert.equal(failed.length, 1);
});

test('ids look like database ids', () => {
  assert.match(newId(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
