import { html, useState } from '../lib/vendor.js';
import { insertRows, updateRow, deleteRow, newId } from '../lib/changes.js';
import { nextColor, LEVELS } from '../lib/schedule.js';
import { CourseCard } from '../components/CourseCard.js';
import { CourseForm } from '../components/CourseForm.js';
import { Button } from '../components/Button.js';

export function Courses({ data, change }) {
  const [adding, setAdding] = useState(false);
  const levelName = Object.fromEntries(LEVELS);
  const of = (table, course) => data[table].filter(row => row.course_id === course.id);

  // the planner spaces a lesson from this date; "order" keeps a typed list in the same order
  const newTopic = (courseId, name, order = 0) =>
    ({ id: newId(), course_id: courseId, name, level: 'shaky', created_at: new Date(Date.now() + order).toISOString() });

  function addCourse({ name, topics }) {
    const course = { id: newId(), name, color: nextColor(data.courses) };
    change([
      insertRows('courses', course),
      insertRows('topics', topics.map((topic, order) => newTopic(course.id, topic, order)))
    ], `${name} added`);
  }

  function removeCourse(course) {
    // Undo puts back everything that is deleted with the course
    const restore = ['topics', 'assessments', 'events', 'study_log'].map(table => [table, of(table, course)])
      .filter(([, rows]) => rows.length).map(([table, rows]) => insertRows(table, rows));
    change([deleteRow('courses', course.id)], `${course.name} removed`, [insertRows('courses', course), ...restore]);
  }

  const setLevel = (topic, level) => change([updateRow('topics', topic.id, { level })],
    `${topic.name} set to ${levelName[level]}`, [updateRow('topics', topic.id, { level: topic.level })]);

  // Undo also reconnects the past sessions that belonged to the topic
  const removeTopic = topic => change([deleteRow('topics', topic.id)], `${topic.name} removed`, [
    insertRows('topics', topic),
    ...data.study_log.filter(row => row.topic_id === topic.id).map(row => updateRow('study_log', row.id, { topic_id: topic.id }))
  ]);

  // Renaming keeps the same row, so comfort level and past sessions stay with it.
  const rename = (table, row, name) => [updateRow(table, row.id, { name })];
  const renameTopic = (topic, name) => change(rename('topics', topic, name), `Renamed to ${name}`, rename('topics', topic, topic.name));

  // class blocks on the calendar carry the course name, so they are renamed with it
  function renameCourse(course, name) {
    const classes = of('events', course).filter(event => event.kind === 'class');
    change([...rename('courses', course, name), ...classes.map(event => updateRow('events', event.id, { title: name }))],
      `Renamed to ${name}`,
      [...rename('courses', course, course.name), ...classes.map(event => updateRow('events', event.id, { title: event.title }))]);
  }

  const addTopic = (course, name) => change([insertRows('topics', newTopic(course.id, name))], `${name} added`);

  return html`
    <header class="page-head"><h1>Courses</h1><${Button} small onClick=${() => setAdding(true)}>Add a course<//></header>
    <p class="note">List every topic covered so far. Each test and quiz includes all of them.</p>
    <div class="cards">
      ${data.courses.map(course => html`
        <${CourseCard} key=${course.id} course=${course} topics=${of('topics', course)}
          onRemove=${removeCourse} onRenameCourse=${renameCourse} onRenameTopic=${renameTopic} onLevel=${setLevel} onRemoveTopic=${removeTopic} onAddTopic=${addTopic} />`)}
    </div>
    ${!data.courses.length && html`<p class="note">No courses yet. Add one to start your plan.</p>`}
    ${adding && html`<${CourseForm} onSave=${addCourse} onClose=${() => setAdding(false)} />`}`;
}
