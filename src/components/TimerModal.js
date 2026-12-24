import { html } from '../lib/vendor.js';
import { LEVELS } from '../lib/schedule.js';
import { countdown } from '../lib/timer.js';
import { Modal } from './Modal.js';
import { Button } from './Button.js';

// onDone(level) saves the session; level is null for a full review.
export function TimerModal({ clock, course, onDone }) {
  const { timer, left } = clock;
  const { session, total, ended, pausedLeft } = timer;
  return html`
    <${Modal} title=${session.title} onClose=${clock.hide}>
      <p class="note">${course}</p>
      ${!ended && html`
        <div class="countdown" role="timer">${countdown(left)}</div>
        <div class="progress"><i style=${{ width: `${(100 * (total - left)) / total}%` }}></i></div>
        <p class="note">Quiz yourself from memory, then check your notes.${session.minutes >= 45 ? ' Take a 5-minute break at the halfway point.' : ''}</p>
        <div class="actions">
          <${Button} secondary onClick=${clock.toggle}>${pausedLeft === null ? 'Pause' : 'Resume'}<//>
          <${Button} onClick=${clock.finish}>Finish<//>
        </div>`}
      ${ended && session.topicId && html`
        <p class="note">How comfortable do you feel now?</p>
        <div class="actions spread">${LEVELS.map(([id, label]) => html`<${Button} secondary small onClick=${() => onDone(id)}>${label}<//>`)}</div>`}
      ${ended && !session.topicId && html`<div class="actions"><${Button} onClick=${() => onDone(null)}>Mark as done<//></div>`}
      <button type="button" class="link" onClick=${clock.clear}>Stop without saving</button>
    <//>`;
}
