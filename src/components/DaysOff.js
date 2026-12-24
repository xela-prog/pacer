import { html, useState } from '../lib/vendor.js';
import { dayChoices, lostBy } from '../lib/daysoff.js';
import { DAY_NAMES, today, nowHours } from '../lib/dates.js';
import { Panel } from './Panel.js';
import { Grow } from './Grow.js';

const duration = minutes => [Math.floor(minutes / 60) && `${Math.floor(minutes / 60)} h`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(' ');

// Seven day buttons. Clicking one opens its choices beside it.
export function DaysOff({ data, week, change }) {
  const [open, setOpen] = useState(null);
  const [place, setPlace] = useState({});

  // The popup floats over the page, left of the day buttons, or above on a narrow screen.
  function toggle(weekday, event) {
    if (open === weekday) return setOpen(null);
    const button = event.currentTarget.getBoundingClientRect();
    const grid = event.currentTarget.closest('.day-buttons').getBoundingClientRect();
    setPlace(grid.left > 200
      ? { right: `${innerWidth - grid.left + 8}px`, top: `${Math.min(button.top, innerHeight - 200)}px` }
      : { left: `${Math.max(8, Math.min(button.left, innerWidth - 200))}px`, bottom: `${innerHeight - button.top + 8}px` });
    setOpen(weekday);
  }

  function pick(item) {
    change(item.steps, 'Change saved');
    setOpen(null);
  }

  return html`
    <${Panel} title="Days off" note="No studying on these days, up to 3" className="days-off">
      ${open !== null && html`<div class="scrim" onClick=${() => setOpen(null)}></div>`}
      <div class="day-buttons">
        ${DAY_NAMES.map((name, weekday) => {
          const day = dayChoices(data, week, weekday);
          const note = day.on ? (day.ever ? 'Every week' : 'This week') : day.ever ? 'Studying this week' : '';
          return html`
            <div key=${name} class="cell">
              <button type="button" class=${day.on ? 'day-button on' : 'day-button'} disabled=${day.locked} aria-expanded=${open === weekday}
                title=${day.locked ? 'You can have up to 3 days off' : ''} onClick=${event => toggle(weekday, event)}>
                <span>${name}</span>${note && html`<small>${note}</small>`}
              </button>
              ${open === weekday && html`
                <${Grow} class="choices" style=${place} role="group" aria-label=${`${name} choices`}>
                  ${day.items.map(item => {
                    const lost = item.warns ? lostBy(data, item.steps, today(), nowHours()) : 0;
                    return html`
                      <button type="button" class=${[item.remove && 'remove', lost && 'warns'].filter(Boolean).join(' ')} onClick=${() => pick(item)}>
                        ${item.label}${lost > 0 && html`<small>Study time will be sacrificed: ${duration(lost)}</small>`}
                      </button>`;
                  })}
                <//>`}
            </div>`;
        })}
      </div>
    <//>`;
}
