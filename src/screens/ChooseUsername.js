import { html, useState } from '../lib/vendor.js';
import { checkUsername } from '../lib/validate.js';
import { AuthLayout } from '../components/AuthLayout.js';
import { Field } from '../components/Field.js';
import { Button } from '../components/Button.js';

// Shown only if the username picked at sign-up could not be saved.
export function ChooseUsername({ save, message, logOut }) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError(checkUsername(username) || await save(username));
  }

  return html`
    <${AuthLayout} title="One more thing." subtitle="Choose a username">
      <form onSubmit=${submit} noValidate>
        <${Field} label="Username" autocomplete="username" value=${username} error=${error || message} onChange=${value => { setUsername(value); setError(''); }} />
        <${Button} type="submit">Save<//>
        <${Button} secondary onClick=${logOut}>Log out<//>
      </form>
    <//>`;
}
