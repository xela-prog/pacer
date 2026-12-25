import { html, useMemo } from '../lib/vendor.js';
import { clock } from '../lib/dates.js';
import { longDay } from '../lib/dates.js';
import { Popover } from './Popover.js';

// The small box that opens next to the cursor when you click an empty spot on the calendar.
export function DayMenu({ spot, onBlock, onTest, onClose }) {
  // Popover opens beside an "anchor"; here that is the point you clicked.
  const anchor = useMemo(() => ({ current: { getBoundingClientRect: () => new DOMRect(spot.x, spot.y, 0, 0), focus() {} } }), [spot]);
  const pick = action => () => { onClose(); action(spot); };

  return html`
    <${Popover} anchor=${anchor} onClose=${onClose} role="menu" aria-label="Add here">
      <div class="options day-menu">
        <small>${longDay(spot.date)} · ${clock(spot.start)}</small>
        <button type="button" role="menuitem" data-start="" onClick=${pick(onBlock)}>Add to schedule</button>
        <button type="button" role="menuitem" onClick=${pick(onTest)}>Add a test or quiz</button>
      </div>
    <//>`;
}
