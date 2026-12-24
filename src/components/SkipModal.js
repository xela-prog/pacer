import { html } from '../lib/vendor.js';
import { Modal } from './Modal.js';
import { Button } from './Button.js';

// Shows what "I can't make it" would change, before it changes anything.
export function SkipModal({ title, movedTo, changes, onKeep, onMove }) {
  return html`
    <${Modal} title=${`Can’t make ${title}?`} onClose=${onKeep}>
      <p class="note">${movedTo ? `It would move to ${movedTo}` : 'There is no free time to move it to'}</p>
      <div class="ready-changes">
        ${changes.map(item => html`<div key=${item.id}><span>${item.name} readiness</span><span>${item.from}% → <b class=${item.to < item.from ? 'down' : 'up'}>${item.to}%</b></span></div>`)}
        ${!changes.length && html`<div>Your readiness stays the same.</div>`}
      </div>
      <div class="actions spread">
        <${Button} secondary onClick=${onKeep}>Keep it<//>
        <${Button} onClick=${onMove}>${movedTo ? 'Move it' : 'Skip it'}<//>
      </div>
    <//>`;
}
