// Decides when you study what. Pure functions: data in, plan out. Nothing here is stored,
// so changing a course, a test or a day off simply produces a new plan.
import { addDays, daysBetween, weekdayOf, toHours, toISO } from './dates.js';
import { assessmentTitle } from './schedule.js';

// comfort decides how long a session is and how many a topic gets
export const LEVEL = {
  lost: { min: 50, times: 4 }, shaky: { min: 45, times: 3 },
  okay: { min: 30, times: 2 }, solid: { min: 25, times: 1 }
};
const ORDER = { lost: 0, shaky: 1, okay: 2, solid: 3 };
const REVIEW_MINUTES = 50;
const MAX_HOURS = 3;

// days between sessions on one topic, as a share of the days left (Cepeda et al. 2008)
export const gapFor = days => Math.max(1, Math.round(days * (days <= 7 ? 0.3 : days <= 30 ? 0.2 : 0.1)));

export function settingsOf(data) {
  const profile = data.profiles[0] ?? {};
  return {
    from: profile.study_from ? toHours(profile.study_from) : 16,
    to: Math.min(22, profile.study_to ? toHours(profile.study_to) : 22),
    daysOff: profile.days_off ?? [],
    review: profile.review_day ?? true,
    exceptions: Object.fromEntries(data.day_exceptions.map(row => [row.day, row.is_off]))
  };
}

// a single date can override the weekly day off, both ways
export const isOff = (settings, date) => settings.exceptions[date] ?? settings.daysOff.includes(weekdayOf(date));

// The study days for one topic, counted from the day its test window opened.
export function idealDays(anchor, testDate, level, position) {
  const span = daysBetween(anchor, testDate);
  const usable = Math.max(1, span - 1);             // the last day is the full review
  const times = Math.min(LEVEL[level].times, usable);
  // a single session is a refresher, so it goes close to the test
  if (times === 1) return [addDays(anchor, Math.max(0, usable - 1 - (position % gapFor(span))))];
  const gap = Math.max(1, Math.min(Math.max(gapFor(span), Math.floor((usable - 1) / times)), Math.floor((usable - 1) / (times - 1))));
  const offset = position % Math.max(1, Math.min(gapFor(span), usable - (times - 1) * gap));
  return Array.from({ length: times }, (unused, k) => addDays(anchor, Math.min(usable - 1, k * gap + offset)));
}

// One job per topic (and one for the review) for every test still to come.
function jobsFor(data, settings, today) {
  const jobs = [];
  const progress = {};
  const upcoming = data.assessments.filter(test => test.due_date > today)
    .sort((a, b) => a.due_date.localeCompare(b.due_date));

  for (const test of upcoming) {
    const course = data.courses.find(item => item.id === test.course_id);
    const topics = data.topics.filter(item => item.course_id === test.course_id)
      .sort((a, b) => ORDER[a.level] - ORDER[b.level]);
    if (!course || !topics.length) continue;

    // The window opens when the test was added, or after the course's previous test.
    const earlier = data.assessments.filter(item => item.course_id === test.course_id && item.due_date < test.due_date)
      .map(item => item.due_date).sort().pop();
    let anchor = test.created_at ? toISO(new Date(test.created_at)) : today;
    if (anchor > today) anchor = today;
    if (earlier && addDays(earlier, 1) > anchor) anchor = addDays(earlier, 1);
    if (anchor >= test.due_date) anchor = addDays(test.due_date, -1);

    const done = data.study_log.filter(row => row.status === 'done' && row.course_id === course.id && row.day >= anchor);
    const counted = (progress[test.id] = { done: 0, total: 0 });
    const add = (topicId, title, minutes, days, finished) => {
      counted.done += Math.min(finished, days.length);
      counted.total += Math.min(finished, days.length);
      jobs.push({ courseId: course.id, topicId, title, minutes, testId: test.id, limit: test.due_date,
        lower: anchor > today ? anchor : today, wanted: days.slice(finished) });
    };

    if (settings.review) {
      // the day before every test or quiz: everything so far
      const reviewed = done.filter(row => !row.topic_id && row.day >= addDays(test.due_date, -3)).length;
      add(null, 'Full review', REVIEW_MINUTES, [addDays(test.due_date, -1)], reviewed);
    }
    topics.forEach((topic, position) => {
      // a lesson added later is spread out from the day it was added, not counted as already behind
      let start = topic.created_at ? toISO(new Date(topic.created_at)) : anchor;
      if (start > today) start = today;
      if (start < anchor) start = anchor;
      if (start >= test.due_date) start = addDays(test.due_date, -1);
      add(topic.id, topic.name, LEVEL[topic.level].min,
        idealDays(start, test.due_date, topic.level, position), done.filter(row => row.topic_id === topic.id).length);
    });
  }
  return { jobs, progress };
}

export function plan(data, today, now = 0) {
  const settings = settingsOf(data);
  const { jobs, progress } = jobsFor(data, settings, today);
  const span = (row) => ({ date: row.day, start: toHours(row.start_time), end: toHours(row.start_time) + row.minutes / 60 });

  const sessions = data.study_log.filter(row => row.status === 'done').map(row => ({
    key: row.id, courseId: row.course_id, topicId: row.topic_id, date: row.day, ...span(row), minutes: row.minutes,
    title: data.topics.find(topic => topic.id === row.topic_id)?.name ?? 'Full review', done: true
  }));
  // time you gave up on is not filled again
  const cancelled = data.study_log.filter(row => row.status === 'cancelled').map(row => ({ ...row, ...span(row) }));

  const overlaps = (list, date, start, end) => list.some(x => x.date === date && start < x.end && end > x.start);
  const fixed = date => [
    ...data.events.filter(event => event.weekday === weekdayOf(date)),
    ...data.assessments.filter(test => test.due_date === date)
  ].map(row => ({ date, start: row.start_time ? toHours(row.start_time) : 10, end: row.end_time ? toHours(row.end_time) : 12 }));
  const hoursOn = date => sessions.reduce((sum, x) => sum + (x.date === date ? x.minutes / 60 : 0), 0);

  // May this job use this day and time?
  function fits(job, date, start) {
    const end = start + job.minutes / 60;
    return !isOff(settings, date)
      && start >= settings.from && end <= settings.to
      && hoursOn(date) + job.minutes / 60 <= MAX_HOURS
      && !sessions.some(x => x.date === date && x.courseId === job.courseId && x.title === job.title)
      && !cancelled.some(x => x.day === date && x.course_id === job.courseId && x.topic_id === job.topicId)
      && !overlaps(sessions, date, start, end) && !overlaps(cancelled, date, start, end)
      && !overlaps(fixed(date), date, start, end);
  }

  function put(job, date, start) {
    sessions.push({
      key: `${job.testId}:${job.topicId ?? 'review'}:${date}`, courseId: job.courseId, topicId: job.topicId,
      testId: job.testId, date, start, end: start + job.minutes / 60, minutes: job.minutes, title: job.title, done: false
    });
    progress[job.testId].total += 1;
  }

  // First, today's sessions stay at the time already written down for them.
  for (const row of data.study_log.filter(item => item.status === 'missed' && item.day === today)) {
    const job = jobs.find(item => item.courseId === row.course_id && item.topicId === row.topic_id
      && item.minutes === row.minutes && item.lower === today && item.wanted.length);
    if (job && fits(job, today, toHours(row.start_time))) {
      put(job, today, toHours(row.start_time));
      job.wanted.shift();
    }
  }

  let lostMinutes = 0;
  for (const job of jobs) {
    for (const ideal of job.wanted) {
      const target = ideal > job.lower ? ideal : job.lower;   // a missed day moves to today or later
      const days = [];
      for (let day = target; day < job.limit; day = addDays(day, 1)) days.push(day);
      for (let day = addDays(target, -1); day >= job.lower; day = addDays(day, -1)) days.push(day);
      // pushed off a day off: take the quietest day nearby
      if (isOff(settings, target)) {
        days.sort((a, b) => hoursOn(a) - hoursOn(b) || Math.abs(daysBetween(target, a)) - Math.abs(daysBetween(target, b)));
      }
      const placed = days.some(day => {
        const earliest = day === today ? Math.max(settings.from, Math.ceil(now * 2) / 2) : settings.from;
        for (let start = earliest; start + job.minutes / 60 <= settings.to; start += 0.5) {
          if (fits(job, day, start)) { put(job, day, start); return true; }
        }
        return false;
      });
      if (!placed) lostMinutes += job.minutes;
    }
  }

  sessions.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  return { sessions, progress, lostMinutes };
}

export const testName = (data, test) => assessmentTitle(test, data.courses.find(course => course.id === test.course_id));
