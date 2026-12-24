import { html } from '../lib/vendor.js';
import { Button } from './Button.js';

// Stays on screen until you act: something you did was not saved.
export function Warning({ count, reason, onRetry, onDismiss }) {
  if (!count) return null;
  return html`
    <div class="warning" role="alert">
      <div>
        <strong>${count === 1 ? 'Your last change was not saved' : `${count} changes were not saved`}</strong>
        <p>It was reversed on screen. ${reason}</p>
      </div>
      <div class="actions">
        <${Button} secondary small onClick=${onDismiss}>Dismiss<//>
        <${Button} small onClick=${onRetry}>Try again<//>
      </div>
    </div>`;
}
