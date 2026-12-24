import { html, useState, useRef, useLayoutEffect } from '../lib/vendor.js';
import { DAY_NAMES, today, addDays, addMonths, monthDays, toDate, longDay, monthName } from '../lib/dates.js';
import { Popover } from './Popover.js';
import { IconButton } from './IconButton.js';
import { Icon } from './Icon.js';

const MOVES = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

// Pacer's own calendar for picking a date. Values are 'YYYY-MM-DD'.
export function DatePicker({ value, onChange, ...rest }) {
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState(value);   // the day the keyboard is on; its month is shown
  const anchor = useRef(null);
  const grid = useRef(null);
  const byKey = useRef(false);

  useLayoutEffect(() => {
    if (byKey.current) grid.current?.querySelector('[tabindex="0"]')?.focus();
    byKey.current = false;
  }, [day]);

  function show() { setDay(value || today()); setOpen(!open); }
  function pick(date) { setOpen(false); anchor.current.focus(); onChange(date); }

  function onKeyDown(event) {
    const next = event.key in MOVES ? addDays(day, MOVES[event.key])
      : event.key === 'PageUp' ? addMonths(day, -1) : event.key === 'PageDown' ? addMonths(day, 1) : null;
    if (!next) return;
    event.preventDefault();
    byKey.current = true;
    setDay(next);
  }

  return html`
    <button type="button" class="control" ref=${anchor} aria-haspopup="dialog" aria-expanded=${open} ...${rest} onClick=${show}>
      <span class="grow">${value ? longDay(value) : 'Choose a date'}</span><${Icon} name="calendar" size=${18} />
    </button>
    ${open && html`
      <${Popover} anchor=${anchor} onClose=${() => setOpen(false)} role="dialog" aria-label="Choose a date">
        <div class="month">
          <div class="month-head">
            <${IconButton} icon="left" label="Previous month" onClick=${() => setDay(addMonths(day, -1))} />
            <strong aria-live="polite">${monthName(day)}</strong>
            <${IconButton} icon="right" label="Next month" onClick=${() => setDay(addMonths(day, 1))} />
          </div>
          <div class="month-grid" ref=${grid} onKeyDown=${onKeyDown}>
            ${DAY_NAMES.map(name => html`<small>${name.slice(0, 2)}</small>`)}
            ${monthDays(day).map(date => html`
              <button type="button" key=${date} aria-label=${longDay(date)} aria-pressed=${date === value}
                class=${[date.slice(0, 7) !== day.slice(0, 7) && 'outside', date === today() && 'now'].filter(Boolean).join(' ')}
                tabindex=${date === day ? 0 : -1} data-start=${date === day ? '' : undefined} onClick=${() => pick(date)}>${toDate(date).getDate()}</button>`)}
          </div>
        </div>
      <//>`}`;
}
