import { html } from '../lib/vendor.js';
import { curve } from '../lib/readiness.js';
import { toDate } from '../lib/dates.js';
import { Modal } from './Modal.js';

const line = points => points.map((y, i) => `${i ? 'L' : 'M'}${(36 + 396 * i / (points.length - 1)).toFixed(1)} ${(144 - 136 * y).toFixed(1)}`).join(' ');
const percent = points => `${Math.round(100 * points[points.length - 1])}%`;

export function ReadinessModal({ data, sessions, test, name, today, onClose }) {
  const planned = curve(data, sessions, test, today);
  const crammed = curve(data, sessions, test, today, true);
  return html`
    <${Modal} title=${name} onClose=${onClose}>
      <p class="note">${toDate(test.due_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      <p class="ready-score"><strong>${percent(planned)}</strong><span>ready on exam day if you follow the plan</span></p>
      <svg class="ready-graph" viewBox="0 0 432 168" role="img" aria-label=${`Readiness on exam day: ${percent(planned)} following the plan, ${percent(crammed)} cramming`}>
        <path class="grid" d="M36 8H432M36 76H432M36 144H432" />
        <text x="0" y="12">100%</text><text x="6" y="80">50%</text><text x="12" y="148">0%</text>
        <text x="36" y="164">Today</text><text x="432" y="164" text-anchor="end">Exam day</text>
        <path class="cram" d=${line(crammed)} />
        <path class="planned" d=${line(planned)} />
      </svg>
      <div class="ready-key">
        <div><span><i></i>Follow the plan</span><b>${percent(planned)}</b></div>
        <div class="cram"><span><i></i>Cram the last two nights</span><b>${percent(crammed)}</b></div>
      </div>
      <p class="ready-foot">An estimate from your comfort levels and planned sessions, not a predicted grade.</p>
    <//>`;
}
