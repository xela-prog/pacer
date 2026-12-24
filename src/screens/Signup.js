import { html, useState } from '../lib/vendor.js';
import { supabase } from '../lib/supabase.js';
import { checkEmail, checkName, checkUsername, checkNewPassword, explain } from '../lib/validate.js';
import { AuthLayout } from '../components/AuthLayout.js';
import { Field } from '../components/Field.js';
import { Button } from '../components/Button.js';
import { ErrorMessage } from '../components/ErrorMessage.js';
import { LegalLink } from '../components/LegalLink.js';

export function Signup({ goLogin }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ email: '', name: '', username: '', password: '', school: '', agreed: false });
  const [errors, setErrors] = useState({});   // one message per field, plus errors.form
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);   // waiting for the emailed link
  // Typing in a field clears its error.
  const set = key => value => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: '', form: '' }));
  };

  function next(event) {
    event.preventDefault();
    const email = checkEmail(form.email);
    setErrors({ email });
    if (!email) setStep(2);
  }

  async function create(event) {
    event.preventDefault();
    const found = {
      name: checkName(form.name),
      username: checkUsername(form.username),
      password: checkNewPassword(form.password),
      agreed: form.agreed ? '' : 'Tick the box to create an account'
    };
    setErrors(found);   // show every problem at once
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      // app.js copies the username into the profiles table once signed in
      // if "Confirm email" is on, the link in the email comes back to this page
      options: { emailRedirectTo: location.origin + location.pathname, data: { full_name: form.name.trim(), username: form.username, school: form.school.trim(), terms_accepted: new Date().toISOString() } }
    });
    if (error) { setErrors({ form: explain(error) }); setBusy(false); }
    else if (!data.session) setConfirming(true);
  }

  if (confirming) return html`
    <${AuthLayout} title="Check your inbox." subtitle=${`We sent a link to ${form.email}`}>
      <div class="muted">Open it to finish creating your account. Look in your spam folder too.</div>
      <${Button} secondary onClick=${goLogin}>Back to log in<//>
    <//>`;

  if (step === 1) return html`
    <${AuthLayout} key="one" title="Stop cramming." subtitle="Create your Pacer account" step=${1}>
      <form onSubmit=${next} noValidate>
        <${Field} label="Email" type="email" autocomplete="email" value=${form.email} error=${errors.email} onChange=${set('email')} />
        <${Button} type="submit">Continue<//>
      </form>
      <div class="muted">Already have an account? <button type="button" class="link" onClick=${goLogin}>Log in</button></div>
    <//>`;

  return html`
    <${AuthLayout} key="two" title="Almost there." subtitle="Tell us about you" step=${2}>
      <form onSubmit=${create} noValidate>
        <input type="email" autocomplete="username" value=${form.email} readOnly hidden />
        <${Field} label="Full name" autocomplete="name" error=${errors.name} value=${form.name} onChange=${set('name')} />
        <${Field} label="Username" name="handle" autocomplete="off" error=${errors.username} hint="Letters, numbers, dots and underscores" value=${form.username} onChange=${set('username')} />
        <${Field} label="Password" type="password" autocomplete="new-password" error=${errors.password} placeholder="At least 8 characters" value=${form.password} onChange=${set('password')} />
        <${Field} label="School (optional)" autocomplete="organization" value=${form.school} onChange=${set('school')} />
        <label class="agree">
          <input type="checkbox" checked=${form.agreed} onChange=${event => set('agreed')(event.target.checked)} />
          <span>I am 14 or older and I accept the terms and privacy policy</span>
        </label>
        <div class="agree-read"><${LegalLink}>Read the terms and privacy policy<//></div>
        <${ErrorMessage} text=${errors.agreed || errors.form} />
        <${Button} type="submit" disabled=${busy}>Create account<//>
        <${Button} secondary onClick=${() => { setStep(1); setErrors({}); }}>Back<//>
      </form>
    <//>`;
}
