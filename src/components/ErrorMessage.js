import { html } from '../lib/vendor.js';

// For errors about the whole form. Its space is reserved even when empty.
export function ErrorMessage({ text }) {
  return html`<div class="error form-error" role="alert">${text}</div>`;
}
