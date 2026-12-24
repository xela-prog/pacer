import { html, useState } from '../lib/vendor.js';
import { supabase } from '../lib/supabase.js';
import { checkEmail, explain } from '../lib/validate.js';
import { AuthLayout } from '../components/AuthLayout.js';
import { Field } from '../components/Field.js';
import { Button } from '../components/Button.js';
import { ErrorMessage } from '../components/ErrorMessage.js';

export function ForgotPassword({ startEmail = '', expired, goLogin }) {
  const [email, setEmail] = useState(startEmail);
  const [errors, setErrors] = useState({ form: expired ? 'That link expired or was used. Get a new one.' : '' });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const problem = checkEmail(email);
    if (problem) return setErrors({ email: problem });
    setBusy(true);
    // the link in the email brings the person back to this same page
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    setBusy(false);
    if (error) return setErrors({ form: explain(error) });
    setSent(true);
  }

  // The same words whether or not the account exists, so this can't be used to find who signed up.
  if (sent) return html`
    <${AuthLayout} title="Check your inbox." subtitle=${`If ${email} has an account, a reset link is on its way.`}>
      <div class="muted">It can take a minute. Look in your spam folder too.</div>
      <${Button} secondary onClick=${goLogin}>Back to log in<//>
    <//>`;

  return html`
    <${AuthLayout} title="Forgot password?" subtitle="We will email you a link to choose a new one">
      <form onSubmit=${submit} noValidate>
        <${Field} label="Email" type="email" autocomplete="email" value=${email} error=${errors.email} onChange=${value => { setEmail(value); setErrors({}); }} />
        <${ErrorMessage} text=${errors.form} />
        <${Button} type="submit" disabled=${busy}>Send reset link<//>
      </form>
      <div class="muted"><button type="button" class="link" onClick=${goLogin}>Back to log in</button></div>
    <//>`;
}
