import { html, useState } from '../lib/vendor.js';
import { supabase } from '../lib/supabase.js';
import { explain } from '../lib/validate.js';
import { Modal } from './Modal.js';
import { Field } from './Field.js';
import { Button } from './Button.js';

const PHRASE = 'Delete this account';

export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const close = () => { setOpen(false); setText(''); setError(''); };

  async function remove(event) {
    event.preventDefault();
    if (text !== PHRASE) return;
    setBusy(true);
    const result = await supabase.rpc('delete_account');
    if (result.error) { setError(explain(result.error)); setBusy(false); return; }
    try { localStorage.clear(); } catch {}
    await supabase.auth.signOut({ scope: 'local' });
  }

  return html`
    <section class="danger-zone">
      <h3>Delete account</h3>
      <p>Permanently removes your account, courses, exams and study history. This cannot be undone.</p>
      <div><${Button} secondary danger small onClick=${() => setOpen(true)}>Delete account<//></div>
    </section>
    ${open && html`
      <${Modal} title="Delete your account?" onClose=${close}>
        <p class="note">Everything in it will be removed for good.</p>
        <form onSubmit=${remove} noValidate>
          <${Field} label=${`Type "${PHRASE}" to confirm`} autocomplete="off" autocapitalize="off" spellcheck="false" value=${text} error=${error} onChange=${setText} />
          <div class="actions">
            <${Button} secondary small onClick=${close}>Cancel<//>
            <${Button} type="submit" small disabled=${busy || text !== PHRASE} class="delete">Delete forever<//>
          </div>
        </form>
      <//>`}`;
}
