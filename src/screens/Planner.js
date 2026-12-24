// The signed-in app: sidebar, the current page, and the data they share.
import { html, useState, useEffect, useCallback } from '../lib/vendor.js';
import { loadAll, write } from '../lib/store.js';
import { createSync } from '../lib/sync.js';
import { plan } from '../lib/planner.js';
import { recordToday } from '../lib/log.js';
import { today, nowHours } from '../lib/dates.js';
import { useTimer } from '../lib/useTimer.js';
import { mark } from '../lib/log.js';
import { readiness, nextTests } from '../lib/readiness.js';
import { applyChange, updateRow } from '../lib/changes.js';
import { sessionSoon } from '../lib/prompts.js';
import { notify } from '../lib/notify.js';
import { sampleSteps } from '../lib/sample.js';
import { Intro } from '../components/Intro.js';
import { Settings } from '../components/Settings.js';
import { TimerModal } from '../components/TimerModal.js';
import { explain } from '../lib/validate.js';
import { Sidebar } from '../components/Sidebar.js';
import { AccountMenu } from '../components/AccountMenu.js';
import { Toast } from '../components/Toast.js';
import { Warning } from '../components/Warning.js';
import { Button } from '../components/Button.js';
import { Courses } from './Courses.js';
import { Calendar } from './Calendar.js';
import { Dashboard } from './Dashboard.js';

const PAGES = [['dashboard', 'Dashboard'], ['calendar', 'Calendar'], ['courses', 'Courses']];
const SCREENS = { dashboard: Dashboard, calendar: Calendar, courses: Courses };
const pageFromAddress = () => (SCREENS[location.hash.slice(1)] ? location.hash.slice(1) : 'dashboard');

export function Planner({ userId, profile, email, logOut, saveProfile }) {
  const studying = useTimer(userId);
  const [opening, setOpening] = useState(false);   // the calendar should open the test form
  const [settings, setSettings] = useState(null);   // which tab is open, or null
  const [page, setPage] = useState(pageFromAddress);
  const [data, setData] = useState(null);
  const [problem, setProblem] = useState('');      // the first load failed
  const [toast, setToast] = useState(null);
  const [pending, setPending] = useState(0);       // changes still being saved
  const [unsaved, setUnsaved] = useState({ changes: [], reason: '' });
  const closeToast = useCallback(() => setToast(null), []);

  const [sync] = useState(() => createSync({
    load: loadAll,
    write,
    onView: (rows, waiting) => { setData(rows); setPending(waiting); },
    onFail: (steps, error) => {
      setToast(null);
      setUnsaved(current => ({ changes: [...current.changes, steps], reason: explain(error) }));
    }
  }));

  const reload = () => sync.reload().then(() => setProblem('')).catch(error => setProblem(explain(error)));

  useEffect(() => {
    reload();
    const onHash = () => setPage(pageFromAddress());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  // ask before closing the tab while something is still being saved
  useEffect(() => {
    if (!pending) return;
    const warn = event => { event.preventDefault(); event.returnValue = ''; };
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [pending > 0]);

  // Every edit goes through here. The screen changes now; the database follows.
  function change(steps, message, undo) {
    setToast({ message, undo: undo && (() => change(undo, 'Undone')) });
    sync.commit(steps);
  }

  function retry() {
    const { changes } = unsaved;
    setUnsaved({ changes: [], reason: '' });
    changes.forEach(steps => sync.commit(steps));
  }

  // the plan is worked out again on every change, and every minute as time passes
  const [minute, setMinute] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setMinute(value => value + 1), 60000);
    return () => clearInterval(timer);
  }, []);
  const schedule = data && plan(data, today(), nowHours());

  // write down what is planned today, for the consistency grid
  const [tried] = useState(() => new Set());
  useEffect(() => {
    if (!data || pending) return;
    const steps = recordToday(data, schedule.sessions, today());
    const signature = JSON.stringify(steps.map(step => step.type === 'delete' ? step.id : step.rows.map(row => [row.topic_id, row.day, row.start_time])));
    if (!steps.length || tried.has(signature)) return;   // never retry in a loop
    tried.add(signature);
    sync.commit(steps);
  }, [data, pending, minute]);

  // reminder before a session, once each
  const [reminded] = useState(() => new Set());
  useEffect(() => {
    const profile = data?.profiles[0];
    if (!profile?.reminders || studying.timer) return;
    const soon = sessionSoon(schedule.sessions, today(), nowHours(), profile.remind_before);
    if (soon && !reminded.has(soon.key)) { reminded.add(soon.key); notify(`${soon.title} starts soon`); }
  }, [data, minute]);

  // saves the session the timer just finished, with your new comfort level
  function finishSession(level) {
    const session = studying.timer.session;
    const topic = data.topics.find(item => item.id === session.topicId);
    if (data.courses.some(course => course.id === session.courseId) && (!session.topicId || topic)) {
      const { steps, undo } = mark(data, session, 'done');
      if (level && level !== topic.level) {
        steps.push(updateRow('topics', topic.id, { level }));
        undo.push(updateRow('topics', topic.id, { level: topic.level }));
      }
      change(steps, doneMessage(session, steps), undo);
    }
    studying.clear();
  }

  // "Database readiness: 71% → 74%", so you see what your answer did
  function doneMessage(session, steps) {
    const test = nextTests(data, today()).find(item => item.course_id === session.courseId);
    const after = applyChange(data, steps);
    const was = test && readiness(data, schedule.sessions, test, today());
    const is = test && readiness(after, plan(after, today(), nowHours()).sessions, test, today());
    if (was == null || is == null) return `${session.title} done`;
    const course = data.courses.find(item => item.id === session.courseId).name;
    return `${course} readiness: ${was === is ? `${is}%` : `${was}% → ${is}%`}`;
  }

  const isNew = data && data.profiles[0]?.intro_done === false;
  const blank = data && !data.courses.length && !data.events.length;
  function finishIntro(keepSample) {
    const profile = data.profiles[0];
    // the flag goes last, so a failed save shows the intro again
    sync.commit([...(keepSample && blank ? sampleSteps(today()) : []), updateRow('profiles', profile.id, { intro_done: true })]);
  }

  const addTest = () => { setOpening(true); location.hash = 'calendar'; };

  const Screen = SCREENS[page];
  return html`
    <div class="shell">
      <${Sidebar} pages=${PAGES} current=${page}>
        <${AccountMenu} username=${profile.username} email=${email} logOut=${logOut} openSettings=${setSettings} />
      <//>
      <main class=${`page ${page}-page`}>
        ${data ? html`<${Screen} data=${data} plan=${schedule} change=${change} studying=${studying}
            addTest=${addTest} opening=${opening} onOpened=${() => setOpening(false)} />`
          : problem ? html`<p class="error">${problem}</p><div><${Button} secondary small onClick=${reload}>Try again<//></div>`
          : html`<p class="note">Loading.</p>`}
      </main>
      ${isNew && html`<${Intro} canChoose=${blank} onFinish=${finishIntro} />`}
      ${data && settings && html`<${Settings} tab=${settings} setTab=${setSettings} data=${data} change=${change} onClose=${() => setSettings(null)}
        account=${{ profile, email, saveProfile, notify: message => setToast({ message }) }} />`}
      ${data && studying.timer && studying.shown && html`<${TimerModal} clock=${studying} onDone=${finishSession}
        course=${data.courses.find(course => course.id === studying.timer.session.courseId)?.name} />`}
      <${Toast} toast=${toast} onDone=${closeToast} />
      <${Warning} count=${unsaved.changes.length} reason=${unsaved.reason} onRetry=${retry}
        onDismiss=${() => setUnsaved({ changes: [], reason: '' })} />
    </div>`;
}
