import { html } from '../lib/vendor.js';
import { addDays, shortDate, today, weekStart } from '../lib/dates.js';
import { IconButton } from './IconButton.js';

// Arrows with the dates between them. Double-click the dates to come back to this week.
export function WeekNav({ week, setWeek, currentLabel }) {
  const back = () => setWeek(weekStart(today()));
  const range = `${shortDate(week)} – ${shortDate(addDays(week, 6))}`;
  return html`
    <div class="week-nav">
      <${IconButton} icon="left" label="Previous week" onClick=${() => setWeek(addDays(week, -7))} />
      <button type="button" class="week-title" title="Double-click to come back to this week" onDblClick=${back}
        onKeyDown=${event => event.key === 'Enter' && back()}>${currentLabel && week === weekStart(today()) ? currentLabel : range}</button>
      <${IconButton} icon="right" label="Next week" onClick=${() => setWeek(addDays(week, 7))} />
    </div>`;
}
