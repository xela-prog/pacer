// Remembers what you last clicked, so a popup can grow out of it and shrink back into it.
let last = null;

function remember(element) {
  const target = element?.closest?.('button, a, [role="combobox"]');
  if (target) last = { element: target, rect: target.getBoundingClientRect(), at: performance.now() };
}

addEventListener('pointerdown', event => remember(event.target), true);
addEventListener('keydown', event => (event.key === 'Enter' || event.key === ' ') && remember(document.activeElement), true);

// the click that just happened, or null if nothing was clicked (a popup that opened by itself)
export const recentClick = () => (last && performance.now() - last.at < 600 ? last : null);
