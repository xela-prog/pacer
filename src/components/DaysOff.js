import { html, useState, useRef, useLayoutEffect } from '../lib/vendor.js';
import { dayChoices, lostBy } from '../lib/daysoff.js';
import { readinessChanges } from '../lib/readiness.js';
import { applyChange } from '../lib/changes.js';
import { DAY_NAMES, today, nowHours } from '../lib/dates.js';
import { Panel } from './Panel.js';
import { useGrow } from '../lib/useGrow.js';

const duration = minutes => [Math.floor(minutes / 60) && `${Math.floor(minutes / 60)} h`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(' ');

// The popup is as wide as its longest line. It goes left of the day buttons, or above or
// below them on a narrow screen, and is then held inside the screen on every side.
function Choices({ anchor, children, ...rest }) {
  const box = useRef(null);
  useLayoutEffect(() => {
    const element = box.current;
    const { button, grid } = anchor;
    const width = element.offsetWidth, height = element.offsetHeight, edge = 8;
    const screen = document.documentElement;
    const beside = grid.left - width - edge >= edge;
    const left = beside ? grid.left - width - edge : button.left;
    const top = beside ? button.top : button.top - height - edge >= edge ? button.top - height - edge : button.bottom + edge;
    element.style.left = `${Math.max(edge, Math.min(left, screen.clientWidth - width - edge))}px`;
    element.style.top = `${Math.max(edge, Math.min(top, screen.clientHeight - height - edge))}px`;
  });
  useGrow(box);   // after placing, so it grows from the right spot
  return html`<div ref=${box} class="choices" ...${rest}>${children}</div>`;
}

// Seven day buttons. Clicking one opens its choices beside it.
export function DaysOff({ data, week, change }) {
  const [open, setOpen] = useState(null);
  const [anchor, setAnchor] = useState(null);   // where the day button and its grid are

  function toggle(weekday, event) {
    if (open === weekday) return setOpen(null);
    setAnchor({ button: event.currentTarget.getBoundingClientRect(), grid: event.currentTarget.closest('.day-buttons').getBoundingClientRect() });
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
                <${Choices} anchor=${anchor} role="group" aria-label=${`${name} choices`}>
                  ${day.items.map(item => {
                    const lost = item.warns ? lostBy(data, item.steps, today(), nowHours()) : 0;
                    const drops = item.warns ? readinessChanges(data, applyChange(data, item.steps), today(), nowHours()).filter(row => row.to < row.from) : [];
                    return html`
                      <button type="button" class=${[item.remove && 'remove', (lost || drops.length) && 'warns'].filter(Boolean).join(' ')} onClick=${() => pick(item)}>
                        ${item.label}${lost > 0 && html`<small>Study time will be sacrificed: ${duration(lost)}</small>`}
                        ${drops.slice(0, 3).map(row => html`<small class="drop"><span>${row.name}</span> ${row.from}% → ${row.to}%</small>`)}
                        ${drops.length > 3 && html`<small class="drop">and ${drops.length - 3} more</small>`}
                      </button>`;
                  })}
                <//>`}
            </div>`;
        })}
      </div>
    <//>`;
}
