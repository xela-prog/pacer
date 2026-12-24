// Light or dark. index.html applies the saved choice before the page draws; this changes it.
export const isDark = () => document.documentElement.dataset.theme === 'dark';

// The new theme pours out of the button as a blob of liquid: a circle whose edge wobbles,
// and settles down as it grows.
const DURATION = 1200;
const FRAMES = 72;
const POINTS = 120; // around the edge

// The outline of the blob when the pour is `p` of the way through (0 to 1).
function blob(p, x, y, reach) {
  const grown = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2; // slow, fast, slow
  const wobble = 0.09 * (1 - p);
  const time = (p * DURATION) / 1000;
  const points = Array.from({ length: POINTS }, (_, i) => {
    const angle = (i / POINTS) * Math.PI * 2;
    const wave = Math.sin(6 * angle + time * 7) + 0.5 * Math.sin(3 * angle - time * 5) + 0.25 * Math.sin(9 * angle + time * 9);
    const radius = reach * grown * (1 + wobble * wave);
    return `${(x + radius * Math.cos(angle)).toFixed(1)}px ${(y + radius * Math.sin(angle)).toFixed(1)}px`;
  });
  return `polygon(${points.join(', ')})`;
}

export function setTheme(dark, button) {
  const root = document.documentElement;
  const apply = () => {
    root.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('pacer-theme', dark ? 'dark' : 'light'); } catch { /* storage is blocked */ }
  };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();

  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); // the far corner
  const frames = Array.from({ length: FRAMES + 1 }, (_, i) => blob(i / FRAMES, x, y, reach));

  document.startViewTransition(apply).ready.then(() => root.animate(
    { clipPath: frames },
    { duration: DURATION, easing: 'linear', fill: 'forwards', pseudoElement: '::view-transition-new(root)' }
  ));
}
