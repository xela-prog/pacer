import { html } from '../lib/vendor.js';

export function Button({ type = 'button', secondary, small, danger, children, ...rest }) {
  const look = ['button', secondary && 'secondary', small && 'small', danger && 'danger', rest.class].filter(Boolean).join(' ');
  return html`<button type=${type} ...${rest} class=${look}>${children}</button>`;
}
