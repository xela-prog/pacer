import { html } from '../lib/vendor.js';

export function Switch({ label, note, on, onFlip }) {
  return html`
    <div class="switch-row">
      <div><span>${label}</span><small>${note}</small></div>
      <button type="button" class="switch" role="switch" aria-checked=${on} aria-label=${label} onClick=${() => onFlip(!on)}><i></i></button>
    </div>`;
}
