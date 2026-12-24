import { html, render, useState, useEffect, useCallback } from './lib/vendor.js';
import { supabase } from './lib/supabase.js';
import './lib/origin.js';
import { checkUsername, explain } from './lib/validate.js';
import { isResetting, endReset, linkFailed } from './lib/recovery.js';
import { AuthLayout } from './components/AuthLayout.js';
import { Button } from './components/Button.js';
import { Login } from './screens/Login.js';
import { Signup } from './screens/Signup.js';
import { ForgotPassword } from './screens/ForgotPassword.js';
import { NewPassword } from './screens/NewPassword.js';
import { ChooseUsername } from './screens/ChooseUsername.js';
import { LegalHost } from './components/LegalHost.js';
import { Planner } from './screens/Planner.js';

const PROFILE = 'id, username, full_name, name_changed_at, username_changed_at';

function App() {
  const [session, setSession] = useState(undefined);   // undefined = still checking
  const [profile, setProfile] = useState(null);
  const [problem, setProblem] = useState('');
  const [page, setPage] = useState(linkFailed ? 'forgot' : 'signup');
  const [resetEmail, setResetEmail] = useState('');
  const [resetting, setResetting] = useState(isResetting);
  const user = session?.user;

  function finishReset() {
    endReset();
    setResetting(false);
    location.hash = '';
  }

  function logOut() {
    finishReset();
    setPage('login');
    location.hash = '';
    return supabase.auth.signOut();
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    // Do not call Supabase inside this callback: it can freeze the client.
    const { data } = supabase.auth.onAuthStateChange((event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  // Returns an error message, or '' once saved.
  const saveProfile = useCallback(async values => {
    const { data, error } = await supabase.from('profiles').update(values).eq('id', user.id).select(PROFILE).single();
    if (error) return error.code === '23505' ? 'That username is taken' : explain(error);
    setProfile(data);
    return '';
  }, [user?.id]);
  const saveUsername = useCallback(username => saveProfile({ username }), [saveProfile]);

  useEffect(() => {
    setProfile(null);
    setProblem('');
    if (!user) return;
    supabase.from('profiles').select(PROFILE).eq('id', user.id).single()
      .then(async ({ data, error }) => {
        if (error) return setProblem(explain(error));
        const wanted = user.user_metadata?.username;
        if (!data.username && wanted && !checkUsername(wanted)) {
          const message = await saveUsername(wanted);
          if (!message) return;
          setProblem(message);
        }
        setProfile(data);
      });
  }, [user?.id]);

  if (session === undefined) return null;
  if (!user) {
    const goLogin = () => setPage('login');
    if (page === 'forgot') return html`<${ForgotPassword} startEmail=${resetEmail} expired=${linkFailed} goLogin=${goLogin} />`;
    if (page === 'login') return html`<${Login} goSignup=${() => setPage('signup')}
      goForgot=${email => { setResetEmail(email); setPage('forgot'); }} />`;
    return html`<${Signup} goLogin=${goLogin} />`;
  }
  if (resetting) return html`<${NewPassword} email=${user.email} done=${finishReset} cancel=${logOut} />`;

  if (!profile || profile.id !== user.id) return html`
    <${AuthLayout} title=${problem ? 'Something went wrong.' : 'Loading.'} subtitle=${problem}>
      <${Button} secondary onClick=${logOut}>Log out<//>
    <//>`;

  if (!profile.username) return html`<${ChooseUsername} save=${saveUsername} message=${problem} logOut=${logOut} />`;
  return html`<${Planner} userId=${user.id} profile=${profile} email=${user.email}
    saveProfile=${saveProfile} logOut=${logOut} />`;
}

render(html`<${App} /><${LegalHost} />`, document.getElementById('root'));
