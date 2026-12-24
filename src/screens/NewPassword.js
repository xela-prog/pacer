import { html, useState } from '../lib/vendor.js';
import { supabase } from '../lib/supabase.js';
import { checkNewPassword, explain } from '../lib/validate.js';
import { AuthLayout } from '../components/AuthLayout.js';
import { Field } from '../components/Field.js';
import { Button } from '../components/Button.js';
import { ErrorMessage } from '../components/ErrorMessage.js';

// Where the emailed link lands. The link has already signed the person in.
export function NewPassword({ email, done, cancel }) {
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const problem = checkNewPassword(password);
    if (problem) return setErrors({ password: problem });
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) { setErrors({ form: explain(error) }); return setBusy(false); }
    // anyone still signed in elsewhere with the old password is signed out
    await supabase.auth.signOut({ scope: 'others' });
    done();
  }

  return html`
    <${AuthLayout} title="Choose a new password." subtitle=${email}>
      <form onSubmit=${submit} noValidate>
        <${Field} label="New password" type="password" autocomplete="new-password" hint="At least 8 characters" value=${password} error=${errors.password} onChange=${value => { setPassword(value); setErrors({}); }} />
        <${ErrorMessage} text=${errors.form} />
        <${Button} type="submit" disabled=${busy}>Save password<//>
        <${Button} secondary onClick=${cancel}>Cancel<//>
      </form>
    <//>`;
}
