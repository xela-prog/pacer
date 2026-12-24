// The two things Pacer asks you about: a session about to start, and a test that is over.
import { daysBetween, toHours } from './dates.js';
import { updateRow } from './changes.js';

const HARDER = { solid: 'okay', okay: 'shaky', shaky: 'lost', lost: 'lost' };

export function finishedTest(data, today, now) {
  return data.assessments
    .filter(test => !test.answered && daysBetween(test.due_date, today) <= 14
      && (test.due_date < today || (test.due_date === today && toHours(test.end_time ?? '12:00') <= now)))
    .sort((a, b) => b.due_date.localeCompare(a.due_date))[0];
}

// "It was hard" moves every topic of the course one level down, so it gets more time.
export function answerTest(data, test, hard) {
  const topics = hard ? data.topics.filter(topic => topic.course_id === test.course_id) : [];
  return {
    steps: [updateRow('assessments', test.id, { answered: true }), ...topics.map(topic => updateRow('topics', topic.id, { level: HARDER[topic.level] }))],
    undo: [updateRow('assessments', test.id, { answered: false }), ...topics.map(topic => updateRow('topics', topic.id, { level: topic.level }))]
  };
}

export function sessionSoon(sessions, today, now, minutesBefore) {
  return sessions.find(x => x.date === today && !x.done && now >= x.start - minutesBefore / 60 && now < x.end);
}
