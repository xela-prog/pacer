// A study timer. It stores the time it ends, so it stays right after a reload or a sleeping tab.
export const startTimer = (session, now) => ({
  session, total: session.minutes * 60, endsAt: now + session.minutes * 60000, pausedLeft: null, ended: false
});
export const secondsLeft = (timer, now) => timer.ended ? 0
  : timer.pausedLeft ?? Math.max(0, Math.round((timer.endsAt - now) / 1000));
export const pauseTimer = (timer, now) => ({ ...timer, pausedLeft: secondsLeft(timer, now) });
export const resumeTimer = (timer, now) => ({ ...timer, endsAt: now + timer.pausedLeft * 1000, pausedLeft: null });
export const countdown = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
