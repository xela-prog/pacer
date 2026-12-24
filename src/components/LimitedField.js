import { html, useState } from '../lib/vendor.js';
import { nextChange, longDate } from '../lib/dates.js';
import { Field } from './Field.js';
import { Button } from './Button.js';

// A value that can only be changed every few months, so saving asks you to confirm.
export function LimitedField({ label, value, changedAt, months, check, save, ...rest }) {
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const until = nextChange(changedAt, months);
  const changed = draft !== value;
  const every = months === 1 ? 'month' : `${months} months`;

  const reset = () => { setDraft(value); setError(''); setConfirming(false); };

  async function submit(event) {
    event.preventDefault();
    if (!changed) return;
    const problem = check(draft);
    if (problem) return setError(problem);
    if (!confirming) return setConfirming(true);
    setBusy(true);
    setError(await save(draft) || '');
    setConfirming(false);
    setBusy(false);
  }

  const hint = until ? `You can change it again on ${longDate(until)}`
    : confirming ? `After this you can't change it again for ${months === 1 ? 'a month' : every}`
    : `Can be changed once every ${every}`;

  return html`
    <form onSubmit=${submit} noValidate>
      <${Field} label=${label} value=${draft} hint=${hint} error=${error} disabled=${Boolean(until) || busy} ...${rest}
        onChange=${text => { setDraft(text); setError(''); setConfirming(false); }} />
      ${changed && !until && html`
        <div class="actions">
          <${Button} secondary small onClick=${reset}>Cancel<//>
          <${Button} type="submit" small disabled=${busy}>${confirming ? 'Confirm' : 'Save'}<//>
        </div>`}
    </form>`;
}
