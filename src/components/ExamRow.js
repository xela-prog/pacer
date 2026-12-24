import { html } from '../lib/vendor.js';
import { COLORS } from '../lib/schedule.js';
import { daysBetween, toDate } from '../lib/dates.js';

export function ExamRow({ name, date, today, color, progress, ready, onReady }) {
  const away = daysBetween(today, date);
  const { done = 0, total = 0 } = progress ?? {};
  return html`
    <div class="exam-row">
      <div><span>${name}</span><b>${away === 0 ? 'Today' : away === 1 ? 'Tomorrow' : `In ${away} days`}</b></div>
      <div><small>${toDate(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</small><small>${total ? `${done} of ${total} done` : 'No sessions'}${ready !== null && html` · <button type="button" class="ready-link" aria-label=${`Show readiness for ${name}`} onClick=${onReady}>${ready}% ready</button>`}</small></div>
      <i><i style=${{ width: `${total ? (100 * done) / total : 0}%`, background: `var(--${COLORS[color] ? color : 'slate'}-bar, ${(COLORS[color] ?? COLORS.slate)[1]})` }}></i></i>
    </div>`;
}
