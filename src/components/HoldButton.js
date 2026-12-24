import { html, useState, useRef, useEffect } from '../lib/vendor.js';

const HOLD = 1200;   // milliseconds

// Acts only after being held down. Letting go or sliding off early cancels it.
export function HoldButton({ label, holding, onDone, ...rest }) {
  const [down, setDown] = useState(false);
  const timer = useRef(null);

  const stop = () => { clearTimeout(timer.current); timer.current = null; setDown(false); };
  function start() {
    if (timer.current) return;
    setDown(true);
    timer.current = setTimeout(() => { stop(); onDone(); }, HOLD);
  }
  useEffect(() => stop, []);

  const isKey = event => event.key === 'Enter' || event.key === ' ';
  // a finger stays "captured" by the button when it slides off, so check where it is
  function moved(event) {
    const box = event.currentTarget.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) stop();
  }

  return html`
    <button type="button" class=${down ? 'hold down' : 'hold'} style=${{ '--hold': `${HOLD}ms` }} ...${rest}
      onPointerDown=${event => event.button === 0 && start()} onPointerUp=${stop} onPointerLeave=${stop} onPointerCancel=${stop}
      onPointerMove=${moved} onBlur=${stop} onContextMenu=${event => event.preventDefault()}
      onKeyDown=${event => { if (isKey(event)) { event.preventDefault(); if (!event.repeat) start(); } }}
      onKeyUp=${event => isKey(event) && stop()}>
      <span aria-live="polite">${down ? holding : label}</span>
    </button>`;
}
