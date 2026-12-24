import { html, useState } from '../lib/vendor.js';
import { supabase } from '../lib/supabase.js';
import { checkEmail, explain } from '../lib/validate.js';
import { AuthLayout } from '../components/AuthLayout.js';
import { Field } from '../components/Field.js';
import { Button } from '../components/Button.js';
import { ErrorMessage } from '../components/ErrorMessage.js';

export function Login({ goSignup, goForgot }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [askPassword, setAskPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const found = {
      email: checkEmail(email),
      password: askPassword && !password ? 'Enter your password' : ''
    };
    setErrors(found);
    if (found.email || found.password) return;
    if (!askPassword) return setAskPassword(true);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    // On success this screen is replaced, so only failures need handling.
    if (error) { setErrors({ form: explain(error) }); setBusy(false); }
  }

  return html`
    <${AuthLayout} title="Stop cramming." subtitle="Log in to your Pacer account">
      <form onSubmit=${submit} noValidate>
        <${Field} label="Email" type="email" autocomplete="email" value=${email} error=${errors.email} onChange=${value => { setEmail(value); setErrors({}); }} />
        ${askPassword && html`
          <${Field} label="Password" type="password" autocomplete="current-password" value=${password} error=${errors.password} onChange=${value => { setPassword(value); setErrors({}); }} />`}
        <${ErrorMessage} text=${errors.form} />
        <${Button} type="submit" disabled=${busy}>${askPassword ? 'Log in' : 'Continue'}<//>
      </form>
      <div class="muted"><button type="button" class="link" onClick=${() => goForgot(email)}>Forgot password?</button></div>
      <div class="muted">New user? <button type="button" class="link" onClick=${goSignup}>Sign up</button></div>
    <//>`;
}
