import { html, useState } from '../lib/vendor.js';
import { COLORS, LEVELS } from '../lib/schedule.js';
import { IconButton } from './IconButton.js';
import { Segmented } from './Segmented.js';
import { Button } from './Button.js';
import { EditableName } from './EditableName.js';

export function CourseCard({ course, topics, onRemove, onLevel, onRemoveTopic, onAddTopic, onRenameCourse, onRenameTopic }) {
  const [draft, setDraft] = useState('');
  const [background, color] = COLORS[course.color] ?? COLORS.slate;

  function add(event) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    onAddTopic(course, name);
    setDraft('');
  }

  return html`
    <section class="card" aria-label=${course.name}>
      <header style=${{ background, color }}>
        <h2><${EditableName} value=${course.name} maxlength="80" onRename=${name => onRenameCourse(course, name)} /></h2>
        <${IconButton} icon="trash" label=${`Remove ${course.name}`} onClick=${() => onRemove(course)} />
      </header>
      <div class="card-body">
        ${topics.map(topic => html`
          <div class="topic" key=${topic.id}>
            <div class="topic-head"><${EditableName} value=${topic.name} maxlength="120" onRename=${name => onRenameTopic(topic, name)} /><${IconButton} icon="close" label=${`Remove ${topic.name}`} onClick=${() => onRemoveTopic(topic)} /></div>
            <${Segmented} label=${`Comfort with ${topic.name}`} choices=${LEVELS} value=${topic.level} onPick=${level => onLevel(topic, level)} />
          </div>`)}
        <form class="inline" onSubmit=${add}>
          <input aria-label=${`New topic for ${course.name}`} placeholder="New topic" maxlength="120" value=${draft} onInput=${event => setDraft(event.target.value)} />
          <${Button} type="submit" secondary small>Add<//>
        </form>
      </div>
    </section>`;
}
