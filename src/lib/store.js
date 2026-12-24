// The only file that reads and writes planner data. Row-level security in the
// database makes sure each person only ever gets their own rows.
import { supabase } from './supabase.js';
import { ORDER, keyOf } from './changes.js';

// a request that hangs counts as failed after 10 seconds
async function run(query) {
  const { data, error } = await query.abortSignal(AbortSignal.timeout(10000));
  if (error) throw error;
  return data;
}

export async function loadAll() {
  const names = Object.keys(ORDER);
  const rows = await Promise.all(names.map(name => {
    // naming created_at makes a missing database update fail loudly
    let query = supabase.from(name).select(name === 'assessments' ? 'id,user_id,course_id,kind,due_date,start_time,end_time,subject,created_at,answered' : '*').order(ORDER[name]);
    if (name === 'study_log') query = query.gte('day', new Date(Date.now() - 200 * 864e5).toISOString().slice(0, 10));
    return run(query);
  }));
  return Object.fromEntries(names.map((name, i) => [name, rows[i]]));
}

const remove = (table, id) => run(supabase.from(table).delete().eq(keyOf(table), id));

async function writeStep(step) {
  const { type, table, id } = step;
  // upsert, so trying again after a lost reply does not create a duplicate
  if (type === 'insert') return { ...step, rows: await run(supabase.from(table).upsert(step.rows, { defaultToNull: false }).select()) };
  if (type === 'delete') await remove(table, id);
  else if (!(await run(supabase.from(table).update(step.values).eq(keyOf(table), id).select())).length) {
    throw new Error('That item no longer exists.');
  }
  return step;
}

// Saves every step, or none: if one fails, rows added by the earlier ones are removed.
export async function write(steps) {
  const done = [];
  try {
    for (const step of steps) done.push(await writeStep(step));
    return done;
  } catch (error) {
    for (const step of done.reverse()) {
      if (step.type === 'insert') for (const row of step.rows) await remove(step.table, row[keyOf(step.table)]).catch(() => {});
    }
    throw error;
  }
}
