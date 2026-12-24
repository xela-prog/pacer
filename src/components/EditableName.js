import { html, useState, useRef, useLayoutEffect } from '../lib/vendor.js';
import { Icon } from './Icon.js';

// A name you can click to change. Enter or clicking away saves it, Escape keeps the old one.
export function EditableName({ value, maxlength, onRename }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const input = useRef(null);
  const done = useRef(false);   // stops a second save when the box loses focus

  useLayoutEffect(() => { if (editing) input.current.select(); }, [editing]);

  function start() { setDraft(value); done.current = false; setEditing(true); }
  function finish(keep) {
    if (done.current) return;
    done.current = true;
    setEditing(false);
    const name = draft.trim();
    if (keep && name && name !== value) onRename(name);
  }
  function onKeyDown(event) {
    if (event.key === 'Enter') { event.preventDefault(); finish(true); }
    if (event.key === 'Escape') { event.preventDefault(); finish(false); }
  }

  return editing
    ? html`<input class="rename" ref=${input} aria-label=${`New name for ${value}`} maxlength=${maxlength} value=${draft}
        onInput=${event => setDraft(event.target.value)} onKeyDown=${onKeyDown} onBlur=${() => finish(true)} />`
    : html`<button type="button" class="name-button" aria-label=${`Rename ${value}`} onClick=${start}>
        <span>${value}</span><${Icon} name="edit" size=${14} />
      </button>`;
}
