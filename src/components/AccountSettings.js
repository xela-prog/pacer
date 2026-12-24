import { html, useState } from '../lib/vendor.js';
import { supabase } from '../lib/supabase.js';
import { checkName, checkUsername, checkNewPassword, explain } from '../lib/validate.js';
import { Field } from './Field.js';
import { LimitedField } from './LimitedField.js';
import { Button } from './Button.js';
import { DeleteAccount } from './DeleteAccount.js';

export function AccountSettings({ profile, email, saveProfile, notify }) {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);
  const set = key => value => { setForm({ ...form, [key]: value }); setErrors({}); setDone(''); };

  const saver = (key, message) => async value => {
    const problem = await saveProfile({ [key]: value.trim() });
    if (!problem) notify(message);
    return problem;
  };

  async function changePassword(event) {
    event.preventDefault();
    const found = {
      current: form.current ? '' : 'Enter your current password',
      next: checkNewPassword(form.next),
      confirm: form.next === form.confirm ? '' : 'The two passwords differ'
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    const check = await supabase.auth.signInWithPassword({ email, password: form.current });
    if (check.error) setErrors({ current: 'That is not your current password' });
    else {
      const { error } = await supabase.auth.updateUser({ password: form.next });
      if (error) setErrors({ confirm: explain(error) });
      else { setForm({ current: '', next: '', confirm: '' }); setDone('Password updated'); }
    }
    setBusy(false);
  }

  return html`
    <div class="stack">
      <${LimitedField} label="Name" autocomplete="name" months=${6} value=${profile.full_name ?? ''} changedAt=${profile.name_changed_at}
        check=${text => checkName(text)} save=${saver('full_name', 'Name changed')} />
      <${LimitedField} label="Username" name="handle" autocomplete="off" months=${1} value=${profile.username} changedAt=${profile.username_changed_at}
        check=${checkUsername} save=${saver('username', 'Username changed')} />
      <form onSubmit=${changePassword} noValidate>
        <h3>Change password</h3>
        <input type="email" autocomplete="username" value=${email} readOnly hidden />
        <${Field} label="Current password" type="password" autocomplete="current-password" value=${form.current} error=${errors.current} onChange=${set('current')} />
        <${Field} label="New password" type="password" autocomplete="new-password" value=${form.next} error=${errors.next} onChange=${set('next')} />
        <${Field} label="Confirm new password" type="password" autocomplete="new-password" hint=${done} value=${form.confirm} error=${errors.confirm} onChange=${set('confirm')} />
        <div class="actions"><${Button} type="submit" small disabled=${busy}>Update password<//></div>
      </form>
      <${DeleteAccount} />
    </div>`;
}
