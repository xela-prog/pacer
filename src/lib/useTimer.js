import { useState, useEffect } from './vendor.js';
import { startTimer, secondsLeft, pauseTimer, resumeTimer, countdown } from './timer.js';
import { notify } from './notify.js';

const read = key => {
  try {
    const timer = JSON.parse(localStorage.getItem(key));
    // forget a timer left over from another day
    return timer && Date.now() - timer.endsAt < 864e5 ? timer : null;
  } catch { return null; }
};

export function useTimer(userId) {
  const key = `pacer.timer.${userId}`;
  const [timer, setTimer] = useState(() => read(key));
  const [shown, setShown] = useState(false);
  const [, setTick] = useState(0);
  const left = timer ? secondsLeft(timer, Date.now()) : 0;

  useEffect(() => {
    try { timer ? localStorage.setItem(key, JSON.stringify(timer)) : localStorage.removeItem(key); } catch {}
    if (!timer || timer.ended || timer.pausedLeft !== null) return;
    const ticking = setInterval(() => setTick(value => value + 1), 500);
    return () => clearInterval(ticking);
  }, [timer]);

  useEffect(() => {
    document.title = timer && !timer.ended ? `${countdown(left)} · Pacer` : 'Pacer';
    if (timer && !timer.ended && left === 0) {
      setTimer({ ...timer, ended: true });
      setShown(true);
      notify(`${timer.session.title}: time is up`);
    }
  }, [left, timer]);

  return {
    timer, left, shown,
    start: session => setTimer(startTimer(session, Date.now())),
    show: () => setShown(true),
    hide: () => setShown(false),
    toggle: () => setTimer(timer.pausedLeft === null ? pauseTimer(timer, Date.now()) : resumeTimer(timer, Date.now())),
    finish: () => setTimer({ ...timer, ended: true }),
    clear: () => { setTimer(null); setShown(false); }
  };
}
