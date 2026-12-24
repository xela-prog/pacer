import { html, useEffect, useLayoutEffect, useRef } from '../lib/vendor.js';

// A floating box next to the control that opened it. It opens below, or above when
// there is no room, and never leaves the screen. Escape or a click outside closes it.
export function Popover({ anchor, onClose, match, children, ...rest }) {
  const box = useRef(null);

  useLayoutEffect(() => {
    const element = box.current;
    const from = anchor.current.getBoundingClientRect();
    if (match) element.style.width = `${from.width}px`;
    const below = innerHeight - from.bottom - 12;
    const above = from.top - 12;
    const up = below < Math.min(element.scrollHeight, 280) && above > below;
    element.style.maxHeight = `${Math.min(up ? above : below, 360)}px`;
    element.style.left = `${Math.max(8, Math.min(from.left, innerWidth - element.offsetWidth - 8))}px`;
    element.style.top = `${up ? from.top - element.offsetHeight - 4 : from.bottom + 4}px`;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.style.transformOrigin = up ? 'bottom left' : 'top left';   // grows out of its control
      element.animate([{ scale: '0.9', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 160, easing: 'ease-out' });
    }
    const start = element.querySelector('[data-start]');
    start?.focus({ preventScroll: true });
    if (start) element.scrollTop = start.offsetTop - element.clientHeight / 2 + start.offsetHeight / 2;
  }, []);

  useEffect(() => {
    const away = event => !box.current.contains(event.target) && onClose();
    addEventListener('resize', onClose);
    addEventListener('scroll', away, true);
    return () => { removeEventListener('resize', onClose); removeEventListener('scroll', away, true); };
  }, []);

  function onKeyDown(event) {
    if (event.key !== 'Escape' && event.key !== 'Tab') return;
    event.preventDefault();
    event.stopPropagation();   // Escape closes this box only, not the popup under it
    onClose();
    anchor.current.focus();
  }

  return html`
    <div class="pop-scrim" onMouseDown=${event => { event.preventDefault(); onClose(); }}></div>
    <div class="popover" ref=${box} onKeyDown=${onKeyDown} ...${rest}>${children}</div>`;
}
