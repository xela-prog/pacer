import { html } from '../lib/vendor.js';
import { Icon } from './Icon.js';

export function IconButton({ icon, label, onClick }) {
  return html`<button type="button" class="icon-button" aria-label=${label} title=${label} onClick=${onClick}><${Icon} name=${icon} /></button>`;
}
