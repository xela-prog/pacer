// What the emailed "reset your password" link brought with it. This has to be read before the
// Supabase client starts, because the client removes it from the address bar.
const arrived = new URLSearchParams(location.hash.slice(1));
const KEY = 'pacer-reset';

// remembered for this tab, so a refresh still asks for the new password
if (arrived.get('type') === 'recovery') sessionStorage.setItem(KEY, 'yes');

export const isResetting = () => sessionStorage.getItem(KEY) === 'yes';
export const endReset = () => sessionStorage.removeItem(KEY);

// true if the link was too old or already used
export const linkFailed = Boolean(arrived.get('error'));
if (linkFailed) history.replaceState(null, '', location.pathname);
