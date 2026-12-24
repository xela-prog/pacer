import { html } from '../lib/vendor.js';
import { COLORS, DAY_START } from '../lib/schedule.js';
import { clock } from '../lib/dates.js';

// Positions are counted in hour rows, so blocks line up exactly with the grid.
const rows = (hours, extra) => `calc(var(--hour) * ${hours} + ${extra}px)`;

export function CalendarEvent({ block, onPick }) {
  const [background, color] = COLORS[block.color] ?? [];
  const range = `${clock(block.start)} – ${clock(block.end)}`;
  const kind = ['event', block.isTest && 'test', block.isStudy && 'study', block.done && 'done'].filter(Boolean).join(' ');
  return html`
    <button type="button" class=${kind} onClick=${() => !block.isStudy && onPick(block)}
      aria-label=${`${block.title} ${range}${block.done ? ', done' : ''}`} title=${`${block.title}, ${range}`}
      style=${{ top: rows(block.start - DAY_START, 1), height: rows(block.end - block.start, -2), background, color }}>
      <span>${block.title}</span>${!block.isStudy && block.end - block.start >= 1 && html`<small>${range}</small>`}
    </button>`;
}
