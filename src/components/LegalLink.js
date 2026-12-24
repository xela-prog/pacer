import { html } from '../lib/vendor.js';
import { openLegal } from '../lib/legal.js';

export function LegalLink({ children }) {
  return html`<button type="button" class="link" onClick=${openLegal}>${children}</button>`;
}
