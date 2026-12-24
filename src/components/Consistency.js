import { html } from '../lib/vendor.js';
import { consistency } from '../lib/log.js';
import { DAY_NAMES, shortDate } from '../lib/dates.js';
import { Panel } from './Panel.js';

const STATES = { all: 'All done', some: 'Partly done', missed: 'Missed', none: 'Nothing planned' };

export function Consistency({ data, today }) {
  const { days, done, planned, streak } = consistency(data, today);
  return html`
    <${Panel} title="Consistency" className="consistency">
      <div><strong>${planned ? Math.round((100 * done) / planned) : 0}%</strong>
        <p class="note">${planned ? `${done} of ${planned} planned sessions done, past 4 weeks` : 'No sessions done yet'}</p></div>
      <div class="heat">
        ${DAY_NAMES.map(name => html`<span>${name.slice(0, 3)}</span>`)}
        ${days.map(day => html`<div class=${day.state} role="img" title=${`${shortDate(day.date)}: ${STATES[day.state]}`} aria-label=${`${shortDate(day.date)}: ${STATES[day.state]}`}></div>`)}
      </div>
      <p class="note">${streak ? `${streak} study days in a row without missing a session` : 'Your streak starts with your first session'}</p>
    <//>`;
}
