import { html, useState } from '../lib/vendor.js';
import { ASSESSMENTS, DAY_START, DAY_END, checkBlock } from '../lib/schedule.js';
import { DAY_NAMES, today, toTime, clock } from '../lib/dates.js';
import { Modal } from './Modal.js';
import { Field } from './Field.js';
import { Segmented } from './Segmented.js';
import { Button } from './Button.js';

const TEST_KINDS = [['quiz', 'Quiz'], ['test', 'Test'], ['exam', 'Exam']];
const WEEKLY_KINDS = [['class', 'Class'], ['work', 'Work'], ['other', 'Other']];
const HALF_HOURS = Array.from({ length: (DAY_END - DAY_START) * 2 + 1 }, (unused, i) => DAY_START + i / 2);
const TIMES = HALF_HOURS.map(hours => [hours, clock(hours)]);
const DAYS = DAY_NAMES.map((name, i) => [i, name]);

// Add or edit anything on the calendar. `initial` decides which form is shown.
export function BlockForm({ initial, data, onSave, onRemove, onClose }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const isTest = ASSESSMENTS.includes(form.kind);
  const editing = Boolean(form.id);
  const set = key => value => { setForm(current => ({ ...current, [key]: value })); setErrors({}); };
  const setNumber = key => value => set(key)(Number(value));
  const courses = [['', 'Choose a course'], ...data.courses.map(course => [course.id, course.name])];

  // Builds the database row for the form.
  function row() {
    const times = { start_time: toTime(form.start), end_time: toTime(form.end) };
    if (isTest) {
      return ['assessments', { course_id: form.courseId, kind: form.kind, due_date: form.date, subject: form.subject.trim() || null, ...times }];
    }
    const course = data.courses.find(item => item.id === form.courseId);
    const title = form.kind === 'class' ? course.name : form.title.trim() || 'Work shift';
    return ['events', { course_id: form.kind === 'class' ? course.id : null, title, kind: form.kind, weekday: form.weekday, ...times }];
  }

  function save(event) {
    event.preventDefault();
    const found = checkBlock(data, form, today());
    setErrors(found);
    if (Object.keys(found).length) return;
    const [table, values] = row();
    onSave(table, form.id, values);
    onClose();
  }

  function removeThis() {
    onRemove();
    onClose();
  }

  const noun = isTest ? 'test or quiz' : 'schedule block';
  return html`
    <${Modal} title=${editing ? `Edit ${noun}` : isTest ? 'Add a test or quiz' : 'Add to your week'} onClose=${onClose}>
      <form onSubmit=${save} noValidate>
        <${Segmented} label="Type" choices=${isTest ? TEST_KINDS : WEEKLY_KINDS} value=${form.kind} onPick=${set('kind')} />
        <small class="error line">${errors.kind || ''}</small>
        ${(isTest || form.kind === 'class') && html`
          <${Field} key="course" label="Course" options=${courses} value=${form.courseId} error=${errors.courseId}
            hint=${data.courses.length ? '' : 'Add a course on the Courses page first'} onChange=${set('courseId')} />`}
        ${isTest && html`<${Field} key="subject" label="Subject (optional)" maxlength="80" value=${form.subject} onChange=${set('subject')} />`}
        ${!isTest && form.kind !== 'class' && html`
          <${Field} key="title" label="Name" maxlength="120" placeholder=${form.kind === 'work' ? 'Work shift' : ''} value=${form.title} error=${errors.title} onChange=${set('title')} />`}
        ${isTest
          ? html`<${Field} key="date" label="Date" type="date" value=${form.date} error=${errors.date} onChange=${set('date')} />`
          : html`<${Field} key="day" label="Every week on" options=${DAYS} value=${form.weekday} onChange=${setNumber('weekday')} />`}
        <div class="pair">
          <${Field} label="Starts" options=${TIMES.slice(0, -1)} value=${form.start} onChange=${setNumber('start')} />
          <${Field} label="Ends" options=${TIMES.slice(1)} value=${form.end} error=${errors.end} onChange=${setNumber('end')} />
        </div>
        <div class="actions">
          ${editing && html`<${Button} secondary danger onClick=${removeThis}>Remove<//>`}
          <${Button} type="submit">${editing ? 'Save changes' : 'Add'}<//>
        </div>
      </form>
    <//>`;
}
