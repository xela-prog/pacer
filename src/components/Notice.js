import { html } from '../lib/vendor.js';
import { Button } from './Button.js';

export function Notice({ text, actions = [] }) {
  return html`
    <div class="notice" role="status">
      <span>${text}</span>
      <span class="actions">${actions.map(([label, run]) => html`<${Button} secondary small onClick=${run}>${label}<//>`)}</span>
    </div>`;
}
