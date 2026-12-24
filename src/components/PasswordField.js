import { html, useState } from '../lib/vendor.js';
import { Icon } from './Icon.js';

// A password box with a button to show or hide what you typed.
export function PasswordField({ id, label, note, onChange, ...rest }) {
  const [shown, setShown] = useState(false);
  return html`
    <div class="field">
      <label for=${id}>${label}</label>
      <div class="password">
        <input id=${id} ...${rest} type=${shown ? 'text' : 'password'} autocapitalize="off" spellcheck="false"
          onInput=${event => onChange(event.target.value)} />
        <button type="button" class="reveal" aria-label=${shown ? 'Hide password' : 'Show password'} aria-pressed=${shown}
          onClick=${() => setShown(!shown)}><${Icon} name=${shown ? 'hide' : 'show'} size=${18} /></button>
      </div>
      ${note}
    </div>`;
}
