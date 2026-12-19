import { byId, fretCount, position, tuning } from './core/fretboard.js';
import { initialState, update } from './state/app-state.js';
import { renderBoard } from './rendering/svg-renderer.js';

const get = id => document.getElementById(id);
const svg = get('neck');
const targets = get('targets');
let state = initialState();
let activeId = position(1, 0).id;
let showSelections;

function redraw() {
  const { first, last } = state.instrument;
  const active = byId.get(activeId);
  const focused = targets.contains(document.activeElement);
  activeId = position(active.string, Math.max(first, Math.min(last, active.fret))).id;
  showSelections = renderBoard(svg, state.instrument, activeId);
  showSelections(state.custom.additions);
  if (focused) targets.querySelector('[tabindex="0"]').focus();
}

function dispatch(type, value) {
  state = update(state, { type, value });
  if (type === 'toggle' || type === 'clear') {
    const selected = state.custom.additions;
    showSelections(selected);
    get('count').value = selected.size;
    get('clear').disabled = !selected.size;
    get('notes').replaceChildren(...Array.from(selected, id => {
      const note = byId.get(id);
      const chip = document.createElement('span');
      const pitch = document.createElement('strong');
      pitch.textContent = note.name + note.octave;
      chip.append(pitch, `String ${note.string} · Fret ${note.fret}`);
      return chip;
    }));
    return;
  }
  syncControls();
  redraw();
  if (type !== 'spacing') get('viewport').scrollLeft = 0;
  else if (state.custom.additions.has(activeId)) {
    targets.querySelector('[tabindex="0"]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}

function syncControls() {
  const { first, last, spacing } = state.instrument;
  for (const mode of ['uniform', 'realistic']) get(mode).setAttribute('aria-pressed', spacing === mode);
  for (const key of ['first', 'last']) {
    get(key).value = state.instrument[key];
    for (const option of get(key).options) {
      option.disabled = key === 'first' ? Number(option.value) > last : Number(option.value) < first;
    }
  }
  get('full').disabled = first === 0 && last === fretCount;
}

for (const key of ['first', 'last']) {
  const select = get(key);
  for (let fret = 0; fret <= fretCount; fret++) select.add(new Option(fret, fret));
  select.onchange = () => dispatch(key, Number(select.value));
}
for (const mode of ['uniform', 'realistic']) get(mode).onclick = () => dispatch('spacing', mode);
get('full').onclick = () => {
  state = update(state, { type: 'first', value: 0 });
  dispatch('last', fretCount);
};
get('clear').onclick = () => dispatch('clear');

function focusCell(target) {
  targets.querySelector('[tabindex="0"]').setAttribute('tabindex', -1);
  activeId = target.dataset.id;
  target.setAttribute('tabindex', 0);
  target.focus({ preventScroll: true });
}

targets.onclick = event => {
  if (!event.target.dataset.id) return;
  focusCell(event.target);
  dispatch('toggle', activeId);
};

targets.onkeydown = event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (!event.repeat) dispatch('toggle', activeId);
    return;
  }
  const { first, last } = state.instrument;
  let { string, fret } = byId.get(activeId);
  switch (event.key) {
    case 'ArrowLeft': fret--; break;
    case 'ArrowRight': fret++; break;
    case 'ArrowUp': string--; break;
    case 'ArrowDown': string++; break;
    case 'Home': fret = first; break;
    case 'End': fret = last; break;
    default: return;
  }
  event.preventDefault();
  if (!tuning[string] || fret < first || fret > last) return;
  const target = targets.querySelector(`[data-id="${position(string, fret).id}"]`);
  focusCell(target);
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
};

syncControls();
redraw();
new ResizeObserver(redraw).observe(get('viewport'));
