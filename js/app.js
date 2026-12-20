import { byId, fretCount, position, tuning } from './core/fretboard.js';
import { initialState, update } from './state/app-state.js';
import { renderBoard } from './rendering/svg-renderer.js';
import { roots, scales } from './core/scales.js';
import { compose } from './rendering/layer-compositor.js';
import { bindLayers } from './ui/layer-controls.js';
import { bindChords } from './ui/chord-panel.js';
import { bindPatterns } from './ui/pattern-controls.js';
import { loadPreferences, savePreferences, ink } from './state/preferences.js';
import { bindAppearance, bindWorkspace } from './ui/appearance.js';
import { bindWakeLock } from './ui/wake-lock.js';

const get = id => document.getElementById(id);
const svg = get('neck');
const targets = get('targets');
let state = initialState(loadPreferences());
let activeId = position(1, 0).id;
let showNotes;
let view = compose(state);
const syncLayers = bindLayers(dispatch);
const syncChords = bindChords(dispatch);
const syncPatterns = bindPatterns(dispatch);
const syncAppearance = bindAppearance(dispatch);
bindWorkspace(dispatch);
bindWakeLock(get('awake'), get('awakeStatus'));
syncAppearance(state.preferences);

function redraw() {
  const { first, last } = state.instrument;
  const active = byId.get(activeId);
  const focused = targets.contains(document.activeElement);
  activeId = position(active.string, Math.max(first, Math.min(last, active.fret))).id;
  showNotes = renderBoard(svg, state.instrument, activeId, state.preferences);
  showNotes(state, view);
  if (focused) targets.querySelector('[tabindex="0"]').focus();
}

function dispatch(type, value) {
  if (type === 'color') return dispatch('appearance', { customFill: value });
  state = update(state, { type, value });
  if (type === 'resetView') {
    activeId = position(1, 0).id;
    syncControls();
    get('highlight').value = '';
    get('zoom').value = '100';
    get('viewport').scrollLeft = 0;
    redraw();
  }
  if (type === 'appearance') {
    syncAppearance(state.preferences);
    get('saveStatus').textContent = savePreferences(state.preferences) ? 'Saved locally' : 'Storage unavailable · Session only';
    view = compose(state);
    syncMusic();
    redraw();
    return;
  }
  if (!['first', 'last', 'spacing', 'zoom'].includes(type)) {
    view = compose(state);
    syncMusic();
    showNotes(state, view);
    const { additions, exclusions } = state.custom;
    get('notes').replaceChildren(...[...additions, ...exclusions].map(id => {
      const note = byId.get(id);
      const chip = document.createElement('span');
      const pitch = document.createElement('strong');
      const { tone } = view.describe(note);
      pitch.textContent = tone.name + tone.octave;
      chip.append(pitch, `${exclusions.has(id) ? 'Excluded' : 'Added'} · String ${note.string} · Fret ${note.fret}`);
      return chip;
    }));
    return;
  }
  syncControls();
  syncChords(state);
  redraw();
  if (type !== 'spacing') get('viewport').scrollLeft = 0;
  else if (state.custom.additions.has(activeId)) {
    targets.querySelector('[tabindex="0"]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}

function syncMusic() {
  syncLayers(state);
  syncChords(state);
  syncPatterns(state);
  for (const [key, value] of Object.entries(state.music)) get(key).value = value;
  get('labels').value = state.display.labels;
  get('showScale').checked = state.layers.scale;
  get('degrees').closest('.legend').hidden = !(
    state.layers.scale || state.layers.patterns || state.layers.triads || state.layers.chords ||
    state.display.highlight !== null || (state.layers.custom && state.custom.additions.size > 0)
  );
  get('harmony').textContent = `Harmony · ${state.music.root} ${view.harmony.toLowerCase()}`;
  get('degrees').replaceChildren(...view.legend.map(tone => {
    const item = document.createElement('label');
    const badge = document.createElement('b');
    badge.style.setProperty('--tone', `var(--interval-${tone.offset})`);
    badge.style.color = ink(state.preferences['interval-' + tone.offset]);
    badge.textContent = tone.degree;
    const picker = document.createElement('input');
    picker.type = 'color';
    const key = 'interval-' + tone.offset;
    picker.value = state.preferences[key];
    picker.setAttribute('aria-label', `Edit color for ${tone.name}, interval ${tone.degree}`);
    item.title = picker.getAttribute('aria-label');
    picker.onchange = () => dispatch('appearance', { [key]: picker.value });
    item.append(badge, tone.name, picker);
    return item;
  }));
}

for (const root of roots.keys()) get('root').add(new Option(root, root));
for (let pc = 0; pc < 12; pc++) {
  const names = [...roots].filter(([, pitch]) => pitch === pc).map(([name]) => name);
  get('highlight').add(new Option(names.join(' / '), pc));
}
for (const name of scales.keys()) get('scale').add(new Option(name, name));
for (const key of ['root', 'scale', 'tonality', 'labels']) {
  get(key).onchange = () => dispatch(key, get(key).value);
}
get('showScale').onchange = event => dispatch('showScale', event.target.checked);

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

// Keyboard, pointer and assistive technology can each move focus independently.
targets.addEventListener('focusin', ({ target }) => {
  if (!target.dataset.id) return;
  targets.querySelector('[tabindex="0"]').setAttribute('tabindex', -1);
  activeId = target.dataset.id;
  target.setAttribute('tabindex', 0);
});

targets.onclick = event => {
  if (!event.target.dataset.id) return;
  event.target.focus({ preventScroll: true });
  dispatch('toggle', event.target.dataset.id);
};

targets.onkeydown = event => {
  const id = event.target.dataset.id;
  if (!byId.has(id)) return;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (!event.repeat) dispatch('toggle', id);
    return;
  }
  const { first, last } = state.instrument;
  let { string, fret } = byId.get(id);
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
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
};

syncMusic();
syncControls();
redraw();
new ResizeObserver(redraw).observe(get('viewport'));
