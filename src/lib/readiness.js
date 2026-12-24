// Readiness: an estimate of how much you will remember on exam day. It is not a predicted grade.
// Your comfort level sets where a topic starts, memory fades a little every day,
// and each session lifts it and makes it fade more slowly.
import { addDays, daysBetween } from './dates.js';
import { plan } from './planner.js';

const START = { lost: 0.25, shaky: 0.45, okay: 0.65, solid: 0.85 };
const HOLD = { lost: 8, shaky: 12, okay: 20, solid: 36 };   // days; larger fades more slowly
// share of the gap to 100% one session closes: less for material you know less, so that
// getting more sessions never makes a weak topic look better than a strong one
const GAIN = { lost: 0.25, shaky: 0.32, okay: 0.4, solid: 0.5 };
const REVIEW_GAIN = 0.25;   // the same for a full review, on every topic
const SLOWER = 1.5;

const average = topics => topics.reduce((sum, topic) => sum + topic.memory, 0) / (topics.length || 1);

function study(topics, session, cramming) {
  for (const topic of topics) {
    if (session.topicId && session.topicId !== topic.id) continue;
    topic.memory += (1 - topic.memory) * (session.topicId ? GAIN[topic.level] : REVIEW_GAIN);
    if (!cramming) topic.hold *= SLOWER;
  }
}

// One value per day from today to exam day. With `cram`, the plan is replaced by
// one pass over every topic in the last two nights.
export function curve(data, sessions, test, today, cram = false) {
  const topics = data.topics.filter(item => item.course_id === test.course_id)
    .map(item => ({ id: item.id, level: item.level, memory: START[item.level], hold: HOLD[item.level] }));
  if (!topics.length) return [];
  const mine = sessions.filter(session => session.courseId === test.course_id);

  // Sessions already finished. After a topic session your answer is the new level, so it only
  // slows the fading. A full review is never rated, so it counts in full.
  for (const session of mine.filter(item => item.done && daysBetween(item.date, today) <= 14)) {
    if (!session.topicId) study(topics, session);
    else for (const topic of topics) if (topic.id === session.topicId) topic.hold *= SLOWER;
  }

  const days = Math.max(1, daysBetween(today, test.due_date));
  const late = [...topics];
  const points = [];
  for (let i = 0; i <= days; i++) {
    if (i > 0) for (const topic of topics) topic.memory *= Math.exp(-1 / topic.hold);
    points.push(average(topics));
    if (i === days) break;
    if (cram) {
      if (i >= days - 2) for (const topic of late.splice(0, Math.ceil(topics.length / Math.min(2, days)))) study(topics, { topicId: topic.id }, true);
    } else {
      const date = addDays(today, i);
      for (const session of mine.filter(item => !item.done && item.date === date)) study(topics, session);
    }
  }
  return points;
}

const percent = points => (points.length ? Math.round(100 * points[points.length - 1]) : null);
export const readiness = (data, sessions, test, today) => percent(curve(data, sessions, test, today));
export const cramReadiness = (data, sessions, test, today) => percent(curve(data, sessions, test, today, true));

// The next test or exam of each course, soonest first.
export function nextTests(data, today) {
  const seen = new Set();
  return data.assessments.filter(test => test.due_date > today)
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
    .filter(test => !seen.has(test.course_id) && seen.add(test.course_id));
}

// Which estimates differ between two versions of the data.
export function readinessChanges(before, after, today, now) {
  const was = plan(before, today, now).sessions;
  const will = plan(after, today, now).sessions;
  return nextTests(before, today).map(test => ({
    id: test.id, courseId: test.course_id, name: before.courses.find(course => course.id === test.course_id)?.name,
    from: readiness(before, was, test, today), to: readiness(after, will, test, today)
  })).filter(item => item.from !== null && item.to !== null && item.from !== item.to);
}
