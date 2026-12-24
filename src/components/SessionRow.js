import { html } from '../lib/vendor.js';
import { Button } from './Button.js';

// One line of Today. state: 'next' | 'running' | 'later' | 'done' | 'cancelled'
export function SessionRow({ title, note, state, clock, onStart, onShow }) {
  return html`
    <div class=${`session-row ${state}`}>
      <div><span>${title}</span><small>${note}</small></div>
      ${state === 'next' && html`<${Button} small onClick=${onStart}>Start<//>`}
      ${state === 'running' && html`<${Button} secondary small onClick=${onShow} aria-label="Show timer">${clock}<//>`}
      ${state === 'later' && html`<em>Later</em>`}
      ${state === 'done' && html`<em class="good">Done</em>`}
      ${state === 'cancelled' && html`<em class="error">Cancelled</em>`}
    </div>`;
}
