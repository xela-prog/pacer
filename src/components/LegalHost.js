import { html, useState, useEffect } from '../lib/vendor.js';
import { LEGAL } from '../lib/legal.js';
import { Modal } from './Modal.js';
import { Segmented } from './Segmented.js';

// The terms and the privacy policy in one popup, on top of whatever screen you are on.
export function LegalHost() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState('fr');

  useEffect(() => {
    const show = () => setOpen(true);
    addEventListener('pacer-legal', show);
    return () => removeEventListener('pacer-legal', show);
  }, []);

  if (!open) return null;
  const text = LEGAL[lang];
  const paragraph = line => Array.isArray(line)
    ? html`<ul>${line.map(item => html`<li>${item}</li>`)}</ul>`
    : html`<p>${line}</p>`;
  const part = ([title, sections]) => html`
    <h3>${title}</h3>
    ${sections.map(([heading, body]) => html`<section key=${heading}><h4>${heading}</h4>${body.map(paragraph)}</section>`)}`;

  return html`
    <${Modal} tall title=${text.title} onClose=${() => setOpen(false)}>
      <${Segmented} label="Langue / Language" choices=${[['fr', 'Français'], ['en', 'English']]} value=${lang} onPick=${setLang} />
      <div class="legal" key=${lang} lang=${lang} tabindex="0">
        ${part(text.terms)}
        <hr />
        ${part(text.privacy)}
        <small>${text.updated}</small>
      </div>
    <//>`;
}
