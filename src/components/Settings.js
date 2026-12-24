import { html, useState, useRef, useLayoutEffect } from '../lib/vendor.js';
import { updateRow } from '../lib/changes.js';
import { settingsOf } from '../lib/planner.js';
import { DAY_START, DAY_END } from '../lib/schedule.js';
import { clock, toTime } from '../lib/dates.js';
import { askToNotify } from '../lib/notify.js';
import { Modal } from './Modal.js';
import { Field } from './Field.js';
import { Switch } from './Switch.js';
import { Segmented } from './Segmented.js';
import { AccountSettings } from './AccountSettings.js';

const HOURS = Array.from({ length: (DAY_END - DAY_START) * 2 + 1 }, (unused, i) => DAY_START + i / 2).map(hours => [hours, clock(hours)]);
const BEFORE = [[5, '5 minutes before'], [10, '10 minutes before'], [15, '15 minutes before'], [30, '30 minutes before'], [60, '1 hour before'], [120, '2 hours before']];

// Changes save as you make them; the notice at the bottom offers Undo.
export function Settings({ tab, setTab, data, change, account, onClose }) {
  const [error, setError] = useState('');
  const profile = data.profiles[0];
  const settings = settingsOf(data);
  const panel = useRef(null);
  const before = useRef(null);   // the panel's height when you pressed the other tab

  function switchTo(next) {
    before.current = panel.current.offsetHeight;
    setError('');
    setTab(next);
  }

  // the popup eases to its new height while the other section slides in from its side
  useLayoutEffect(() => {
    const box = panel.current;
    if (before.current === null || !box.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timing = { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };
    box.animate([{ height: `${before.current}px`, overflow: 'hidden' }, { height: `${box.offsetHeight}px`, overflow: 'hidden' }], timing);
    box.firstElementChild.animate([{ opacity: 0, translate: tab === 'account' ? '24px 0' : '-24px 0' }, { opacity: 1, translate: '0 0' }], timing);
  }, [tab]);

  function save(values) {
    const before = Object.fromEntries(Object.keys(values).map(key => [key, profile[key]]));
    setError('');
    change([updateRow('profiles', profile.id, values)], 'Change saved', [updateRow('profiles', profile.id, before)]);
  }

  function setHours(from, to) {
    if (to <= from) return setError('Must be after the earliest');
    save({ study_from: toTime(from), study_to: toTime(to) });
  }

  return html`
    <${Modal} title="Settings" onClose=${onClose}>
      <${Segmented} label="Section" choices=${[['study', 'Study'], ['account', 'Account']]} value=${tab} onPick=${switchTo} />
      <div class="tab-panel" ref=${panel}>
      ${tab === 'study' ? html`
        <div class="stack" key="study">
          <h3>Study hours</h3>
          <div class="pair">
            <${Field} label="No earlier than" options=${HOURS.slice(0, -2)} value=${settings.from} onChange=${value => setHours(Number(value), settings.to)} />
            <${Field} label="No later than" options=${HOURS.slice(2)} value=${settings.to} error=${error} onChange=${value => setHours(settings.from, Number(value))} />
          </div>
          <h3>Plan and reminders</h3>
          <${Switch} label="Review before each exam" note="Keeps one session for a full review" on=${settings.review} onFlip=${on => save({ review_day: on })} />
          <${Switch} label="Session reminders" note="A notification while Pacer is open" on=${profile.reminders}
            onFlip=${on => { if (on) askToNotify(); save({ reminders: on }); }} />
          ${profile.reminders && html`<${Field} label="Remind me" options=${BEFORE} value=${profile.remind_before} onChange=${value => save({ remind_before: Number(value) })} />`}
        </div>`
        : html`<${AccountSettings} key="account" ...${account} />`}
      </div>
    <//>`;
}
