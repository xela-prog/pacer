// Each function returns an error message, or '' when the value is fine.
// Keep messages short enough to fit on one line under a field.
export function checkEmail(email) {
  if (!email) return 'Enter your email address';
  if (!email.includes('@')) return 'Missing @, like name@example.com';
  return /^[^ @]+@[^ @]+\.[^ @]+$/.test(email) ? '' : 'Incomplete address, like name@example.com';
}

export const checkName = name => name.trim() ? '' : 'Enter your name';

export function checkUsername(name) {
  if (!name) return 'Choose a username';
  if (name.includes('@')) return 'Not an email: pick a name like alex.martin';
  if (name.includes(' ')) return 'No spaces: use a dot or underscore instead';
  const bad = name.match(/[^A-Za-z0-9._]/);
  if (bad) return `"${bad[0]}" is not allowed in a username`;
  if (name.length < 3) return `Too short: ${name.length} of at least 3 characters`;
  if (name.length > 30) return `Too long: ${name.length} of at most 30 characters`;
  return '';
}

export function checkNewPassword(password) {
  if (!password) return 'Choose a password';
  return password.length >= 8 ? '' : `Too short: ${password.length} of at least 8 characters`;
}

// Turns Supabase's wording into something a student can act on.
export function explain(error) {
  if (/invalid login credentials/i.test(error.message)) return 'Wrong email or password';
  if (/already registered/i.test(error.message)) return 'That email has an account. Log in instead.';
  if (/email rate limit/i.test(error.message)) return 'Too many emails sent. Try again in an hour.';
  if (/rate limit|for security purposes/i.test(error.message)) return 'Too many tries. Wait a minute.';
  if (/not authorized/i.test(error.message)) return "Pacer can't email that address yet.";
  if (/different from the old/i.test(error.message)) return 'Choose a password you have not used here';
  if (/NAME_LIMIT/.test(error.message) && !/USERNAME/.test(error.message)) return 'You can only change your name every 6 months';
  if (/USERNAME_LIMIT/.test(error.message)) return 'You can only change your username once a month';
  if (/ROW_LIMIT/.test(error.message)) return 'You have reached the most Pacer can store here.';
  if (/profiles_username_chars/.test(error.message)) return 'Letters, numbers, dots and underscores only';
  if (/not confirmed/i.test(error.message)) return 'Open the link we emailed you, then log in.';
  if (/failed to fetch/i.test(error.message)) return 'No connection. Check your internet.';
  if (/'(subject|created_at|answered|intro_done|full_name|name_changed_at|username_changed_at)' column|column \S*(subject|created_at|answered|intro_done|full_name|name_changed_at|username_changed_at) does not exist/i.test(error.message)) {
    return 'Run the newest files in the supabase folder first.';
  }
  return error.message;
}
