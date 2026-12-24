import { html, useState } from '../lib/vendor.js';
import { Icon } from './Icon.js';
import { Grow } from './Grow.js';
import { HoldButton } from './HoldButton.js';
import { isDark, setTheme } from '../lib/theme.js';
import { openLegal } from '../lib/legal.js';

export function AccountMenu({ username, email, logOut, openSettings }) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(isDark);
  const flipTheme = event => {
    setTheme(!dark, event.currentTarget);
    setDark(!dark);
  };
  const initial = username.trim().charAt(0).toUpperCase();
  const close = event => event.key === 'Escape' && setOpen(false);

  return html`
    <div class="account" onKeyDown=${close}>
      ${open && html`
        <div class="account-scrim" onClick=${() => setOpen(false)}></div>
        <${Grow} class="account-menu" role="menu" aria-label="Account">
          <div class="account-who"><span class="avatar large">${initial}</span><div><strong>${username}</strong><small>${email}</small></div></div>
          <hr />
          <button type="button" role="menuitem" onClick=${() => { setOpen(false); openSettings('study'); }}><${Icon} name="settings" size=${18} />Settings</button>
          <button type="button" role="menuitem" onClick=${() => { setOpen(false); openSettings('account'); }}><${Icon} name="user" size=${18} />Account</button>
          <button type="button" role="menuitemcheckbox" aria-checked=${dark} onClick=${flipTheme}><${Icon} name=${dark ? 'sun' : 'moon'} size=${18} />${dark ? 'Light mode' : 'Dark mode'}</button>
          <button type="button" role="menuitem" onClick=${() => { setOpen(false); openLegal(); }}><${Icon} name="shield" size=${18} />Terms and privacy</button>
          <hr />
          <${HoldButton} role="menuitem" label="Hold to log out" holding="Keep holding…" onDone=${logOut} />
        <//>`}
      <button type="button" class="account-trigger" aria-haspopup="menu" aria-expanded=${open} onClick=${() => setOpen(!open)}>
        <span class="avatar" aria-hidden="true">${initial}</span><span class="grow">${username}</span><span class="phone-only">Account</span><${Icon} name="down" />
      </button>
    </div>`;
}
