// A change is a list of steps: { type: 'insert', table, rows }, { type: 'update', table, id, values }
// or { type: 'delete', table, id }. This applies steps to the data in memory, the same
// way the database will, so the screen can change before the database answers.
export const ORDER = {
  profiles: 'id', courses: 'created_at', topics: 'created_at', assessments: 'due_date',
  events: 'start_time', day_exceptions: 'day', study_log: 'day'
};
// how a row is identified
export const keyOf = table => (table === 'day_exceptions' ? 'day' : 'id');
const COURSE_CHILDREN = ['topics', 'assessments', 'events', 'study_log'];

export const insertRows = (table, rows) => ({ type: 'insert', table, rows: [rows].flat() });
export const updateRow = (table, id, values) => ({ type: 'update', table, id, values });
export const deleteRow = (table, id) => ({ type: 'delete', table, id });

// Ids are made here so a new row can be used right away. (crypto.randomUUID needs https.)
export const newId = () => '10000000-1000-4000-8000-100000000000'
  .replace(/[018]/g, c => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));

// rows without the sort value yet (just added) go last
const by = key => (a, b) => String(a[key] ?? '~').localeCompare(String(b[key] ?? '~'));

export function applyChange(data, steps) {
  const next = { ...data };
  for (const step of steps) {
    const rows = next[step.table];
    if (step.type === 'insert') {
      const key = keyOf(step.table);
      const added = new Set(step.rows.map(row => row[key]));
      next[step.table] = [...rows.filter(row => !added.has(row[key])), ...step.rows].sort(by(ORDER[step.table]));
    } else if (step.type === 'update') {
      next[step.table] = rows.map(row => (row[keyOf(step.table)] === step.id ? { ...row, ...step.values } : row)).sort(by(ORDER[step.table]));
    } else {
      next[step.table] = rows.filter(row => row[keyOf(step.table)] !== step.id);
      // the database forgets the topic of past sessions when the topic is deleted
      if (step.table === 'topics') next.study_log = next.study_log.map(row => (row.topic_id === step.id ? { ...row, topic_id: null } : row));
      // the database deletes a course's topics, tests and classes with it
      if (step.table === 'courses') {
        for (const child of COURSE_CHILDREN) next[child] = next[child].filter(row => row.course_id !== step.id);
      }
    }
  }
  return next;
}
