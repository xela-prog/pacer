import { html } from '../lib/vendor.js';
import { Icon } from './Icon.js';

export function Sidebar({ pages, current, children }) {
  return html`
    <nav class="sidebar">
      <div class="brand"><img src="assets/logo.svg" width="24" height="24" alt="" />Pacer</div>
      ${pages.map(([id, label]) => html`
        <a key=${id} href=${`#${id}`} aria-current=${current === id ? 'page' : undefined}><${Icon} name=${id} size=${18} />${label}</a>`)}
      <div class="sidebar-foot">${children}</div>
    </nav>`;
}
