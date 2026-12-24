import { useLayoutEffect } from './vendor.js';
import { recentClick } from './origin.js';

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// The box shrunk onto the thing that opened it.
function folded(box, origin) {
  if (!origin) return { translate: '0px 16px', scale: '0.96', opacity: 0 };
  const rect = origin.element.isConnected && origin.element.getClientRects().length ? origin.element.getBoundingClientRect() : origin.rect;
  const own = box.getBoundingClientRect();
  const x = rect.left + rect.width / 2 - (own.left + own.width / 2);
  const y = rect.top + rect.height / 2 - (own.top + own.height / 2);
  return { translate: `${x}px ${y}px`, scale: '0.2', opacity: 0 };
}
const OPEN = { translate: '0px 0px', scale: '1', opacity: 1 };

// ref: the element that appears and leaves. part: the box inside it that moves (the rest just fades).
export function useGrow(ref, part) {
  useLayoutEffect(() => {
    const element = ref.current;
    if (reduced() || !element.animate) return;
    const box = part ? element.querySelector(part) : element;
    const origin = recentClick();
    box.animate([folded(box, origin), OPEN], { duration: 240, easing: EASE });
    if (part) element.animate([{ backgroundColor: 'transparent' }, {}], { duration: 240 });

    // Preact removes the element straight away, so a copy that can't be clicked plays the way back.
    return () => {
      const ghost = element.cloneNode(true);
      ghost.classList.add('ghost');
      ghost.setAttribute('inert', '');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      const target = folded(box, origin);   // measure before the original is gone
      element.parentNode.insertBefore(ghost, element.nextSibling);
      ghost.scrollTop = element.scrollTop;
      const moving = part ? ghost.querySelector(part) : ghost;
      if (part) ghost.animate([{}, { backgroundColor: 'transparent' }], { duration: 180, fill: 'forwards' });
      const leaving = moving.animate([OPEN, target], { duration: 180, easing: 'ease-in', fill: 'forwards' });
      leaving.onfinish = leaving.oncancel = () => ghost.remove();
      setTimeout(() => ghost.remove(), 400);
    };
  }, []);
}
