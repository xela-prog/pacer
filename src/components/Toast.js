import { html, useEffect } from '../lib/vendor.js';

// Short notice at the bottom, with Undo when there is something to take back.
export function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDone, 8000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  return html`
    <div class="toast" role="status">${toast.message}
      ${toast.undo && html`<button type="button" onClick=${toast.undo}>Undo</button>`}
    </div>`;
}
