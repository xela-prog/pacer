import { html, useEffect, useRef } from '../lib/vendor.js';
import { IconButton } from './IconButton.js';
import { useGrow } from '../lib/useGrow.js';

export function Modal({ title, onClose, tall, children }) {
  const box = useRef(null);
  const backdrop = useRef(null);
  useGrow(backdrop, '.modal');
  useEffect(() => {
    const onKey = event => {
      const open = document.querySelectorAll('.backdrop:not(.ghost)');
      if (event.key === 'Escape' && open[open.length - 1]?.contains(box.current)) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return html`
    <div class="backdrop" ref=${backdrop} onMouseDown=${event => event.target === event.currentTarget && onClose()}>
      <div class=${tall ? 'modal tall' : 'modal'} ref=${box} role="dialog" aria-modal="true" aria-label=${title}>
        <header><h2>${title}</h2><${IconButton} icon="close" label="Close" onClick=${onClose} /></header>
        ${children}
      </div>
    </div>`;
}
