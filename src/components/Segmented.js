import { html } from '../lib/vendor.js';

// A row of choices where one is selected. choices: [[id, label], ...]
export function Segmented({ label, choices, value, onPick }) {
  return html`
    <div class="segmented" role="group" aria-label=${label}
      style=${{ '--count': choices.length, '--at': choices.findIndex(([id]) => id === value) }}>
      ${choices.map(([id, text]) => html`
        <button type="button" key=${id} aria-pressed=${value === id} onClick=${() => value !== id && onPick(id)}>${text}</button>`)}
    </div>`;
}
