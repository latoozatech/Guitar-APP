import { colors, defaults, ranges, modes, ink } from '../state/preferences.js';

const get = id => document.getElementById(id);
const groups = {
  Fretboard: { 'wood-center': 'Wood', 'wood-edge': 'Edges', fret: 'Frets', fretWidth: 'Fret width',
    string: 'Strings', stringWidth: 'String thickness %', inlay: 'Position dots', dotSize: 'Dot size' },
  'Notes and labels': { shape: 'Shape', radius: 'Marker radius', opacity: 'Opacity %', border: 'Border',
    borderWidth: 'Border width', labelSize: 'Label size', contrast: 'Label color', 'note-text': 'Custom text' },
  Intervals: Object.fromEntries(['1','♭2','2','♭3','3','4','♭5 / ♯4','5','♯5 / ♭6','6','♭7','7'].map((name, i) => ['interval-' + i, name])),
  Patterns: Object.fromEntries(['1 / C','2 / A','3 / G','4 / E','5 / D','6','7'].map((name, i) => ['pattern-' + i, name])),
  'Layers and fading': { triad: 'Triad ring', chord: 'Chord ring', indicator: 'Added note', customFill: 'Custom fill',
    fade: 'Faded notes %', boundaryFade: 'Faded boundaries %', fill: 'Pattern fill %' }
};

export function bindAppearance(dispatch) {
  const dialog = get('appearance');
  get('settings').onclick = () => dialog.showModal();
  get('closeSettings').onclick = () => dialog.close();
  get('defaults').onclick = () => dispatch('appearance', defaults);
  const controls = new Map();
  function field(parent, key, name) {
    const label = document.createElement('label');
    const input = document.createElement(modes[key] ? 'select' : 'input');
    const value = document.createElement('span');
    if (modes[key]) for (const option of modes[key]) input.add(new Option(option, option));
    else if (ranges[key]) {
      input.type = 'range';
      [, input.min, input.max] = ranges[key];
    } else input.type = 'color';
    label.append(name, value, input);
    parent.append(label);
    controls.set(key, { input, value });
    input.oninput = () => dispatch('appearance', { [key]: ranges[key] ? input.valueAsNumber : input.value });
  }
  field(get('fields'), 'theme', 'Theme');
  for (const [title, entries] of Object.entries(groups)) {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = title;
    details.append(summary);
    for (const [key, name] of Object.entries(entries)) field(details, key, name);
    get('fields').append(details);
  }
  return prefs => {
    const root = document.documentElement;
    root.dataset.theme = prefs.theme;
    for (const key of Object.keys(colors)) {
      root.style.setProperty('--' + key, prefs[key]);
      if (key.startsWith('pattern-') || key === 'chord') root.style.setProperty('--ink-' + key, ink(prefs[key]));
    }
    for (const [key, { input, value }] of controls) {
      input.value = prefs[key];
      if (ranges[key]) value.textContent = prefs[key];
    }
    controls.get('note-text').input.disabled = prefs.contrast === 'Automatic';
    get('color').value = prefs.customFill;
  };
}

export function bindWorkspace(dispatch) {
  const root = document.documentElement;
  // Allow focused notes and panels to scroll clear of a wrapping header.
  const header = document.querySelector('header');
  const measureHeader = () => root.style.setProperty('--header-height', header.offsetHeight + 'px');
  measureHeader();
  new ResizeObserver(measureHeader).observe(header);
  const fullscreen = get('fullscreen');
  const controls = get('controls');
  function setHidden(hidden) {
    root.classList.toggle('board-only', hidden);
    controls.textContent = hidden ? 'Show controls' : 'Hide controls';
    controls.setAttribute('aria-expanded', !hidden);
  }
  function sync(enabled) {
    root.classList.toggle('full', enabled);
    setHidden(false);
    fullscreen.textContent = enabled ? 'Exit fullscreen' : 'Fullscreen';
    dispatch('fullscreen', enabled);
  }
  controls.onclick = () => setHidden(!root.classList.contains('board-only'));
  get('resetView').onclick = () => dispatch('resetView');
  document.addEventListener('fullscreenchange', () => sync(Boolean(document.fullscreenElement)));
  fullscreen.onclick = async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (root.classList.contains('full')) return sync(false);
    try { await root.requestFullscreen(); }
    catch { sync(true); setHidden(true); }
  };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.fullscreenElement && !get('appearance').open) sync(false);
  });
  get('zoom').onchange = e => dispatch('zoom', Number(e.target.value));
  get('highlight').onchange = e => dispatch('highlight', e.target.value === '' ? null : Number(e.target.value));
}
