import { html } from '../lib/vendor.js';
import { LegalLink } from './LegalLink.js';

// Shared frame for every signed-out screen: logo, heading, optional step bar.
export function AuthLayout({ title, subtitle, step, children }) {
  return html`
    <div class="auth"><main>
      <div class="logo"><img src="assets/logo.svg" alt="Pacer" width="40" height="40" /></div>
      <h1>${title}<span>${subtitle}</span></h1>
      ${step && html`
        <div class="muted">Step ${step} of 2</div>
        <div class="steps" aria-hidden="true">
          <span class="on"></span><span class=${step === 2 ? 'on' : ''}></span>
        </div>`}
      ${children}
      <div class="muted legal-links"><${LegalLink}>Terms and privacy<//></div>
    </main></div>`;
}
