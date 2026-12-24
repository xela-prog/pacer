import { html, useState } from '../lib/vendor.js';
import { Select } from './Select.js';
import { DatePicker } from './DatePicker.js';
import { PasswordField } from './PasswordField.js';

let count = 0;

// A labelled input, dropdown (options), date (type="date") or text box (multiline).
// The line under it is always there, so an error never moves the page.
export function Field({ label, hint, error, value, onChange, options, multiline, type, ...rest }) {
  const [id] = useState(() => `field-${++count}`);
  const note = html`<small class=${error ? 'error' : ''} aria-live="polite">${error || hint || ''}</small>`;
  const invalid = error ? 'true' : 'false';

  // Our own controls are buttons, so they are named by the text rather than wrapped in a <label>.
  if (options || type === 'date') {
    const shared = { value, onChange, 'aria-labelledby': id, 'aria-invalid': invalid, ...rest };
    return html`
      <div class="field"><span id=${id}>${label}</span>
        ${options ? html`<${Select} options=${options} ...${shared} />` : html`<${DatePicker} ...${shared} />`}
        ${note}
      </div>`;
  }

  if (type === 'password') {
    return html`<${PasswordField} id=${id} label=${label} note=${note} value=${value} onChange=${onChange} aria-invalid=${invalid} ...${rest} />`;
  }

  const shared = { value, onInput: event => onChange(event.target.value), 'aria-invalid': invalid, ...rest };
  return html`
    <label class="field">${label}
      ${multiline ? html`<textarea ...${shared} />` : html`<input type=${type} ...${shared} />`}
      ${note}
    </label>`;
}
