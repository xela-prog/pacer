import { html, useState, useEffect } from '../lib/vendor.js';
import { weekBlocks, COLORS } from '../lib/schedule.js';
import { settingsOf, isOff, testName } from '../lib/planner.js';
import { mark } from '../lib/log.js';
import { countdown } from '../lib/timer.js';
import { answerTest, finishedTest, sessionSoon } from '../lib/prompts.js';
import { permission, askToNotify } from '../lib/notify.js';
import { Notice } from '../components/Notice.js';
import { DAY_NAMES, addDays, today, weekStart, toDate, toHours, clock, nowHours } from '../lib/dates.js';
import { Panel } from '../components/Panel.js';
import { WeekNav } from '../components/WeekNav.js';
import { SessionRow } from '../components/SessionRow.js';
import { ExamRow } from '../components/ExamRow.js';
import { Button } from '../components/Button.js';

export function Dashboard({ data, plan, change, studying, addTest }) {
  const [week, setWeek] = useState(() => weekStart(today()));
  const [undo, setUndo] = useState(null);      // set for a few seconds after "I can't make it"
  const now = today();
  const settings = settingsOf(data);
  const courseOf = id => data.courses.find(course => course.id === id);

  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(timer);
  }, [undo]);

  const mine = plan.sessions.filter(session => session.date === now);
  const active = studying.timer?.session;
  const isActive = session => active && !session.done && session.date === active.date && session.start === active.start;
  const next = mine.find(session => !session.done);
  const note = session => `${courseOf(session.courseId)?.name} · ${session.minutes} min`;

  const rows = [
    ...mine.map(session => ({
      key: session.key, at: session.start, title: session.title, note: html`<b class="narrow-only">${clock(session.start)} · </b>${note(session)}`,
      state: session.done ? 'done' : isActive(session) ? 'running' : !active && session === next ? 'next' : 'later',
      clock: countdown(studying.left), onShow: studying.show, onStart: () => studying.start(session)
    })),
    ...data.study_log.filter(row => row.day === now && row.status === 'cancelled').map(row => ({
      key: row.id, at: toHours(row.start_time), state: 'cancelled',
      title: data.topics.find(topic => topic.id === row.topic_id)?.name ?? 'Full review', note: courseOf(row.course_id)?.name
    }))
  ].sort((a, b) => a.at - b.at);

  function cannot() {
    const { steps, undo: back } = mark(data, next, 'cancelled');
    change(steps, `${next.title} moved to another day`);
    setUndo(back);
  }

  // one notice at a time: a finished test first, then a session about to start
  const profile = data.profiles[0];
  const over = finishedTest(data, now, nowHours());
  const soon = !over && profile.reminders && !active && sessionSoon(plan.sessions, now, nowHours(), profile.remind_before);
  const answer = hard => { const { steps, undo: back } = answerTest(data, over, hard); change(steps, hard ? 'Topics will get more time' : 'Noted', back); };
  const notice = over ? { text: `How did ${testName(data, over)} go?`, actions: [['Went well', () => answer(false)], ['It was hard', () => answer(true)]] }
    : soon && { text: `${soon.title} ${nowHours() < soon.start ? 'starts' : 'started'} at ${clock(soon.start)}`,
      actions: permission() === 'default' ? [['Allow alerts', askToNotify]] : [] };

  const upcoming = data.assessments.filter(test => test.due_date >= now)
    .sort((a, b) => a.due_date.localeCompare(b.due_date));
  const days = weekBlocks(data, week);
  const date = toDate(now);

  return html`
    <header class="page-head">
      <h1>${date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h1>
      <${Button} secondary small class="desktop-only" onClick=${addTest}>Add a test or quiz<//>
    </header>
    ${notice && html`<${Notice} ...${notice} />`}
    ${!data.courses.length ? html`<p class="note">Your planner is empty. <a href="#courses">Add a course</a> to get a plan.</p>`
      : !upcoming.length && html`<p class="note">Add a test or exam on the <a href="#calendar">calendar</a> to get study sessions.</p>`}
    <${Panel} className="week-panel">
      <${WeekNav} week=${week} setWeek=${setWeek} currentLabel="This week" />
      <div class="week">
        ${days.map((blocks, i) => {
          const day = addDays(week, i);
          const off = isOff(settings, day);
          const work = blocks.filter(block => block.row.kind === 'work');
          const list = [
            ...blocks.filter(block => block.isTest).map(block => ({ title: block.title, note: clock(block.start), look: 'test' })),
            ...plan.sessions.filter(session => session.date === day).map(session => ({
              title: session.title, time: clock(session.start), note: session.done ? 'Done' : courseOf(session.courseId)?.name, color: courseOf(session.courseId)?.color
            }))
          ];
          if (list.length) list.push(...work.map(block => ({ title: block.title, note: `${clock(block.start)} – ${clock(block.end)}`, look: 'work' })));
          const busy = !list.length && (off ? 'Day off' : work[0]?.title);
          return html`
            <div class="week-day">
              <h3 class=${day === now ? 'today' : ''} aria-current=${day === now ? 'date' : undefined}><span>${DAY_NAMES[i].slice(0, 3)} ${toDate(day).getDate()}${day === now && html`<b class="wide-only"> · today</b>`}</span></h3>
              <div><div class="snap">
                ${list.map(item => html`<${Tile} item=${item} />`)}
                ${busy && html`<div class="busy">${busy}</div>`}
              </div></div>
            </div>`;
        })}
      </div>
    <//>
    <div class="dash-bottom">
      <${Panel} title="Today" className="today-panel">
        <div class="fill"><div class="snap rows">
          ${rows.map(({ key, ...row }) => html`<${SessionRow} key=${key} ...${row} />`)}
          ${!rows.length && html`<p class="note">Nothing planned for today.</p>`}
        </div></div>
        ${!active && (undo || next) && html`
          <div>${undo
            ? html`<${Button} secondary small onClick=${() => { change(undo, 'Undone'); setUndo(null); }}>Undo<//>`
            : html`<${Button} secondary small onClick=${cannot}>I can't make it<//>`}</div>`}
      <//>
      <${Panel} title="Upcoming exams" className="exams-panel">
        <div class="fill"><div class="snap exams">
          ${upcoming.map(test => html`<${ExamRow} key=${test.id} name=${testName(data, test).replace(/ exam$/, '')} date=${test.due_date}
            today=${now} color=${courseOf(test.course_id)?.color} progress=${plan.progress[test.id]} />`)}
          ${!upcoming.length && html`<p class="note">No exams yet.</p>`}
        </div></div>
      <//>
    </div>`;
}

// One block in the week overview.
function Tile({ item }) {
  const tint = COLORS[item.color];
  return html`
    <div class=${`tile ${item.look ?? ''}`} title=${item.title} style=${tint && { background: tint[0], '--course-text': tint[1] }}>
      <span>${item.title}</span><small>${item.time && html`<b class="phone-only">${item.time} · </b>`}${item.note}</small>
    </div>`;
}
