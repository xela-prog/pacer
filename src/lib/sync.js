// Keeps the screen instant and honest. What you see is the last saved data plus the
// changes still on their way. A change that fails is dropped, so it disappears again.
import { applyChange } from './changes.js';

export function createSync({ load, write, onView, onFail }) {
  let saved = null;
  let waiting = [];
  let queue = Promise.resolve();   // one save at a time, in the order you made them

  const show = () => onView(waiting.reduce((data, job) => applyChange(data, job.steps), saved), waiting.length);

  async function reload() {
    saved = await load();
    show();
  }

  function commit(steps) {
    const job = { steps };
    waiting.push(job);
    show();
    queue = queue.then(async () => {
      let failure = null;
      try {
        saved = applyChange(saved, await write(steps));
      } catch (error) {
        failure = error;
        // ask the database what it really has; keep what we had if it can't be reached
        try { saved = await load(); } catch {}
      }
      waiting = waiting.filter(other => other !== job);
      show();
      if (failure) onFail(steps, failure);
    });
    return queue;
  }

  return { reload, commit };
}
