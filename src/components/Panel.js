import { html } from '../lib/vendor.js';

// A white card with a heading.
export function Panel({ title, note, className = '', children }) {
  return html`
    <section class=${`panel ${className}`}>
      ${title && html`<h2>${title}</h2>`}
      ${note && html`<p class="note">${note}</p>`}
      ${children}
    </section>`;
}
