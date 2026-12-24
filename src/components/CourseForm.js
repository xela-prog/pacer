import { html, useState } from '../lib/vendor.js';
import { Modal } from './Modal.js';
import { Field } from './Field.js';
import { Button } from './Button.js';

export function CourseForm({ onSave, onClose }) {
  const [form, setForm] = useState({ name: '', topics: '' });
  const [errors, setErrors] = useState({});
  const set = key => value => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: '' }));
  };

  function save(event) {
    event.preventDefault();
    const name = form.name.trim();
    const topics = form.topics.split('\n').map(line => line.trim().slice(0, 120)).filter(Boolean);
    const found = {
      name: name ? '' : 'Add a course name',
      topics: topics.length ? '' : 'Add at least one topic'
    };
    setErrors(found);
    if (found.name || found.topics) return;
    onSave({ name, topics });
    onClose();
  }

  return html`
    <${Modal} title="Add a course" onClose=${onClose}>
      <form onSubmit=${save} noValidate>
        <${Field} label="Course name" maxlength="80" value=${form.name} error=${errors.name} onChange=${set('name')} />
        <${Field} label="Topics, one per line" multiline rows="4" value=${form.topics} error=${errors.topics} onChange=${set('topics')} />
        <div class="actions"><${Button} type="submit">Add course<//></div>
      </form>
    <//>`;
}
