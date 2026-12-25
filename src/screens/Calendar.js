import { html, useState, useEffect, useRef } from '../lib/vendor.js';
import { insertRows, updateRow, deleteRow, newId } from '../lib/changes.js';
import { weekBlocks, ASSESSMENTS, DAY_START, DAY_END } from '../lib/schedule.js';
import { settingsOf, isOff } from '../lib/planner.js';
import { DAY_NAMES, addDays, today, weekStart, weekdayOf, toDate } from '../lib/dates.js';
import { CalendarEvent } from '../components/CalendarEvent.js';
import { BlockForm } from '../components/BlockForm.js';
import { Button } from '../components/Button.js';
import { WeekNav } from '../components/WeekNav.js';
import { Consistency } from '../components/Consistency.js';
import { DaysOff } from '../components/DaysOff.js';
import { DayMenu } from '../components/DayMenu.js';

const HOURS = Array.from({ length: DAY_END - DAY_START + 1 }, (unused, i) => DAY_START + i);
const EMPTY = { courseId: '', subject: '', title: '', date: '', weekday: 0 };

export function Calendar({ data, plan, change, opening, onOpened }) {
  const [week, setWeek] = useState(() => weekStart(today()));
  const [form, setForm] = useState(null);
  const [spot, setSpot] = useState(null);   // where you clicked on an empty day
  const grid = useRef(null);
  // on a narrow screen the week scrolls sideways, so start at today
  useEffect(() => {
    const head = grid.current?.querySelector('.day-head.today');
    if (head) grid.current.scrollLeft = head.offsetLeft - 56;
  }, []);
  const settings = settingsOf(data);

  const newTest = () => setForm({ ...EMPTY, kind: 'quiz', date: addDays(today(), 7), start: 10, end: 12 });
  const newBlock = () => setForm({ ...EMPTY, kind: 'class', weekday: weekdayOf(today()), start: 9, end: 11 });

  // the dashboard's "Add a test or quiz" button lands here
  useEffect(() => {
    if (!opening) return;
    newTest();
    onOpened();
  }, [opening]);

  function clickDay(event, date) {
    if (event.target.closest('.event')) return;
    const box = event.currentTarget.getBoundingClientRect();
    const hour = DAY_START + ((event.clientY - box.top) / box.height) * (DAY_END - DAY_START);
    const start = Math.max(DAY_START, Math.min(DAY_END - 0.5, Math.floor(hour * 2) / 2));
    setSpot({ x: event.clientX, y: event.clientY, date, start });
  }
  const testAt = ({ date, start }) => setForm({ ...EMPTY, kind: 'quiz', date, start, end: Math.min(DAY_END, start + 2) });
  const blockAt = ({ date, start }) => setForm({ ...EMPTY, kind: 'class', weekday: weekdayOf(date), start, end: Math.min(DAY_END, start + 1) });

  // Turns a calendar block back into form values.
  const edit = ({ row, table, start, end }) => setForm({
    ...EMPTY, id: row.id, table, row, start, end, kind: row.kind, courseId: row.course_id ?? '',
    ...(table === 'assessments' ? { date: row.due_date, subject: row.subject ?? '' } : { title: row.title, weekday: row.weekday })
  });

  function save(table, id, values) {
    const added = { id: newId(), ...values, ...(table === 'assessments' && { created_at: new Date().toISOString() }) };
    change([id ? updateRow(table, id, values) : insertRows(table, added)], id ? 'Change saved' : 'Added');
    // jump to the week of a new test so you can see it
    if (ASSESSMENTS.includes(values.kind)) setWeek(weekStart(values.due_date));
  }

  function removeBlock() {
    const { table, id, row } = form;
    change([deleteRow(table, id)], 'Removed', [insertRows(table, row)]);
  }

  // study sessions are placed by the planner, so they cannot be edited
  const study = date => plan.sessions.filter(session => session.date === date).map(session => ({
    key: session.key, title: session.title, start: session.start, end: session.end, done: session.done, isStudy: true,
    color: data.courses.find(course => course.id === session.courseId)?.color
  }));
  const days = weekBlocks(data, week);

  return html`
    <header class="page-head">
      <h1>Calendar</h1>
      <${WeekNav} week=${week} setWeek=${setWeek} />
      <div class="head-actions">
        <${Button} secondary small onClick=${newBlock}>Add to schedule<//>
        <${Button} small onClick=${newTest}>Add a test or quiz<//>
      </div>
    </header>
    <div class="calendar-layout">
      <div class="calendar" ref=${grid}>
        <div class="calendar-grid">
          <div class="corner"></div>
          ${days.map((unused, i) => {
            const date = addDays(week, i);
            return html`<div class=${date === today() ? 'day-head today' : 'day-head'}><div>${DAY_NAMES[i]}<span>${toDate(date).getDate()}</span></div></div>`;
          })}
          <div class="hours">${HOURS.map((hour, i) => html`<div style=${{ top: `calc(var(--hour) * ${i})` }}>${hour}:00</div>`)}</div>
          ${days.map((blocks, i) => {
            const date = addDays(week, i);
            const off = isOff(settings, date);
            return html`
              <div class=${off ? 'day off' : 'day'} role="group" aria-label=${DAY_NAMES[i]} onClick=${event => clickDay(event, date)}>
                ${off && html`<div class="off-label">Day off</div>`}
                ${[...blocks.filter(block => !block.isTest), ...study(date), ...blocks.filter(block => block.isTest)]
                  .map(block => html`<${CalendarEvent} key=${block.key} block=${block} onPick=${edit} />`)}
              </div>`;
          })}
        </div>
      </div>
      <aside>
        <${Consistency} data=${data} today=${today()} />
        <${DaysOff} data=${data} week=${week} change=${change} />
      </aside>
    </div>
    ${spot && html`<${DayMenu} spot=${spot} onBlock=${blockAt} onTest=${testAt} onClose=${() => setSpot(null)} />`}
    ${form && html`<${BlockForm} initial=${form} data=${data} onSave=${save} onRemove=${removeBlock} onClose=${() => setForm(null)} />`}`;
}
