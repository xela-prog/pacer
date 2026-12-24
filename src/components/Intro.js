import { html, useState } from '../lib/vendor.js';
import { Modal } from './Modal.js';
import { Button } from './Button.js';

const STEPS = {
  schedule: ['Add your schedule', 'Put your classes and work shifts in the calendar, so sessions only land in free time.'],
  comfort: ['Say how comfortable you are', 'Mark each topic Lost, Shaky, Okay or Solid. The less sure you are, the more time Pacer gives it.'],
  study: ['Study one session at a time', 'Start the sessions listed under Today. If you cannot make it, Pacer moves them.'],
  start: ['Choose how to start', 'Pacer can fill your week with sample courses and events. Keep them to look around, or start empty.'],
  course: ['Add your first course', 'Add a course and its topics, then put its exam on the calendar. Pacer builds your plan from there.']
};

// onFinish(keepSample) runs once. canChoose is false when the account already has data.
export function Intro({ canChoose, onFinish }) {
  const ids = Object.keys(STEPS).filter(id => canChoose || id !== 'start');
  const [index, setIndex] = useState(0);
  const [sample, setSample] = useState(canChoose);
  const id = ids[index];
  const next = () => setIndex(index + 1);
  const choose = keep => { setSample(keep); next(); };

  return html`
    <${Modal} title=${STEPS[id][0]} onClose=${() => onFinish(sample)}>
      <p class="note">${STEPS[id][1]}</p>
      <div class="dots" aria-label=${`Step ${index + 1} of ${ids.length}`}>${ids.map((unused, i) => html`<i class=${i <= index ? 'on' : ''}></i>`)}</div>
      <div class="actions">
        ${index > 0 && html`<${Button} secondary small onClick=${() => setIndex(index - 1)}>Back<//>`}
        <span class="grow"></span>
        ${id === 'start' && html`
          <${Button} secondary small onClick=${() => choose(false)}>Start empty<//>
          <${Button} small onClick=${() => choose(true)}>Keep sample week<//>`}
        ${id === 'course' && html`<${Button} small onClick=${() => { onFinish(sample); location.hash = 'courses'; }}>Add your first course<//>`}
        ${id !== 'start' && id !== 'course' && html`<${Button} small onClick=${next}>Next<//>`}
      </div>
      <button type="button" class="link" onClick=${() => onFinish(sample)}>Skip intro</button>
    <//>`;
}
