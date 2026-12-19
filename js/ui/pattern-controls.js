import { compatible, systems } from '../core/patterns.js';
import { policies } from '../state/pattern-state.js';

export function bindPatterns(dispatch) {
  const get = id => document.getElementById(id);
  const container = get('patterns');
  const controls = { system: get('system'), notes: get('notePolicy'),
    boundaries: get('boundaries'), style: get('style') };
  for (const [type, select] of Object.entries(controls)) {
    for (const item of policies[type] ?? systems) select.add(new Option(item, item));
    select.onchange = () => dispatch(type, select.value);
  }
  get('all').onclick = () => dispatch('pattern', 'All');
  get('none').onclick = () => dispatch('pattern', 'None');
  get('showPatterns').onchange = event => dispatch('showPatterns', event.target.checked);

  return ({ patterns, layers, music }) => {
    const reasons = [];
    for (const option of controls.system.options) {
      option.disabled = !compatible(music.scale, option.value);
      const reason = option.value === '3NPS' ? 'seven-note scales only' : 'pentatonics or minor blues only';
      option.text = option.disabled ? option.value + ' — ' + reason : option.value;
      if (option.disabled) reasons.push(option.text);
    }
    get('availability').textContent = reasons.join('. ');
    get('showPatterns').checked = layers.patterns;
    get('patternBar').hidden = !layers.patterns;
    for (const [type, select] of Object.entries(controls)) select.value = patterns[type];
    if (container.dataset.system !== patterns.system) {
      container.dataset.system = patterns.system;
      container.replaceChildren(...patterns.ids.map((id, index) => {
        const button = document.createElement('button');
        button.textContent = id;
        button.setAttribute('aria-label', patterns.system + ' pattern ' + id);
        button.style.setProperty('--color', `var(--pattern-${index})`);
        button.style.setProperty('--button-ink', `var(--ink-pattern-${index})`);
        button.onclick = () => dispatch('pattern', id);
        return button;
      }));
    }
    for (const button of container.children) {
      button.setAttribute('aria-pressed', patterns.selected.includes(button.textContent));
    }
  };
}
