import { html, useState, useRef } from '../lib/vendor.js';
import { Popover } from './Popover.js';
import { Icon } from './Icon.js';

const MOVES = { ArrowDown: 1, ArrowUp: -1, Home: -Infinity, End: Infinity };

// Pacer's own dropdown. options is a list of [value, text].
export function Select({ options, value, onChange, ...rest }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef(null);
  const typed = useRef({ text: '', at: 0 });
  const current = options.findIndex(([id]) => String(id) === String(value));

  function pick(id) {
    setOpen(false);
    anchor.current.focus();
    if (String(id) !== String(value)) onChange(String(id));
  }

  // arrows move through the list; typing jumps to the entry that starts that way
  function onKeyDown(event) {
    const items = [...event.currentTarget.querySelectorAll('[role="option"]')];
    let next = -1;
    if (event.key in MOVES) next = Math.max(0, Math.min(items.length - 1, items.indexOf(document.activeElement) + MOVES[event.key]));
    else if (event.key.length === 1 && event.key !== ' ') {
      const fresh = event.timeStamp - typed.current.at > 700;
      typed.current = { text: (fresh ? '' : typed.current.text) + event.key.toLowerCase(), at: event.timeStamp };
      next = options.findIndex(([, text]) => String(text).toLowerCase().startsWith(typed.current.text));
    }
    if (next < 0) return;
    event.preventDefault();
    items[next].focus();
  }

  return html`
    <button type="button" class="control" ref=${anchor} role="combobox" aria-haspopup="listbox" aria-expanded=${open} ...${rest}
      onClick=${() => setOpen(!open)}
      onKeyDown=${event => { if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setOpen(true); } }}>
      <span class="grow">${options[current]?.[1] ?? ''}</span><${Icon} name="down" />
    </button>
    ${open && html`
      <${Popover} anchor=${anchor} match onClose=${() => setOpen(false)} role="listbox">
        <div class="options" onKeyDown=${onKeyDown}>
          ${options.map(([id, text], i) => html`
            <button type="button" key=${id} role="option" tabindex="-1" aria-selected=${i === current} data-start=${i === Math.max(0, current) ? '' : undefined}
              onClick=${() => pick(id)}>${text}</button>`)}
        </div>
      <//>`}`;
}
