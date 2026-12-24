import { html, useRef } from '../lib/vendor.js';
import { useGrow } from '../lib/useGrow.js';

// A floating box that grows out of what you clicked.
export function Grow({ children, ...rest }) {
  const box = useRef(null);
  useGrow(box);
  return html`<div ref=${box} ...${rest}>${children}</div>`;
}
