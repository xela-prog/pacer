// The example week a new account starts with. Every item is a normal row, so it can be removed.
import { addDays } from './dates.js';
import { insertRows, newId } from './changes.js';

const COURSES = [
  { name: 'Database', color: 'plum', exam: 2, weekday: 0, start: '09:00', end: '12:00',
    topics: [['SQL joins', 'shaky'], ['Normalization', 'lost'], ['Indexes', 'okay']] },
  { name: 'Java', color: 'amber', exam: 6, quiz: 3, weekday: 2, start: '10:00', end: '13:00',
    topics: [['Interfaces', 'okay'], ['Exceptions', 'shaky'], ['Collections', 'okay']] },
  { name: 'Linear algebra', color: 'teal', exam: 9, weekday: 3, start: '09:00', end: '11:00',
    topics: [['Dot product', 'solid'], ['Planes', 'lost'], ['Lines', 'shaky']] }
];

export function sampleSteps(today) {
  const courses = [], topics = [], assessments = [], events = [];
  const created_at = new Date().toISOString();
  for (const sample of COURSES) {
    const id = newId();
    courses.push({ id, name: sample.name, color: sample.color });
    sample.topics.forEach(([name, level]) => topics.push({ id: newId(), course_id: id, name, level }));
    const test = (kind, days, start_time, end_time) =>
      assessments.push({ id: newId(), course_id: id, kind, due_date: addDays(today, days), start_time, end_time, created_at });
    test('exam', sample.exam, '10:00', '12:00');
    if (sample.quiz) test('quiz', sample.quiz, '13:00', '14:00');
    events.push({ id: newId(), course_id: id, title: sample.name, kind: 'class', weekday: sample.weekday, start_time: sample.start, end_time: sample.end });
  }
  events.push({ id: newId(), course_id: null, title: 'Work shift', kind: 'work', weekday: 1, start_time: '14:00', end_time: '22:00' });
  return [insertRows('courses', courses), insertRows('topics', topics), insertRows('assessments', assessments), insertRows('events', events)];
}
