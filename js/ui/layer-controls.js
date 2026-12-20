import { roots } from '../core/scales.js';
import { groups, inversions, qualities } from '../core/triads.js';

const get = id => document.getElementById(id);
export function bindLayers(dispatch) {
  for (const name of roots.keys()) get('triadRoot').add(new Option(name, name));
  for (const name of qualities.keys()) get('quality').add(new Option(name, name));
  const visibility = { triads: 'triadVisible', custom: 'customVisible', chords: 'chordVisible' };
  function revealPanel(id) {
    const panel = get(id + 'Panel');
    if (!panel.hidden) (panel.querySelector('#voicings') ?? [...panel.querySelectorAll('.options')].at(-1)).scrollIntoView({ block: 'nearest' });
  }
  get('collapsePanel').onclick = () => {
    const tab = document.querySelector('.summary [aria-expanded="true"]');
    tab?.click();
    tab?.focus();
  };
  for (const id of Object.keys(visibility)) {
    get(id + 'Tab').onclick = () => {
      dispatch('panel', id);
      revealPanel(id);
    };
    get(id).onchange = event => {
      const enabled = event.target.checked;
      dispatch(id, enabled);
      if (enabled) {
        if (get(id + 'Panel').hidden) dispatch('panel', id);
        revealPanel(id);
      }
    };
    get(visibility[id]).onchange = event => dispatch(id, event.target.checked);
  }
  for (const id of ['clear', 'restore', 'reset']) get(id).onclick = () => dispatch(id);
  for (const id of ['mode', 'colorMode', 'color', 'reference']) {
    get(id).onchange = event => dispatch(id, event.target.value);
  }
  const triad = (field, choice) => dispatch('triad', { field, choice });
  const fields = { triadRoot: 'root', quality: 'quality', triadDisplay: 'display' };
  for (const [id, field] of Object.entries(fields)) get(id).onchange = e => triad(field, e.target.value);
  get('triadSource').onchange = e => triad('linked', e.target.value === 'Key');
  const choices = { selectedInversions: inversions, stringGroups: groups };
  for (const [field, values] of Object.entries(choices)) {
    for (const choice of [...values, 'All', 'None']) {
      const button = document.createElement('button');
      button.textContent = field === 'stringGroups' && values.includes(choice) ? [...choice].join('–') : choice;
      if (values.includes(choice)) button.dataset.choice = choice;
      button.onclick = () => triad(field, choice);
      get(field).append(button);
    }
  }
  return ({ layers, triads, custom, display }) => {
    for (const id of Object.keys(visibility)) {
      get(visibility[id]).checked = layers[id];
      get(id).checked = layers[id];
      get(id + 'Tab').setAttribute('aria-expanded', display.panel === id);
      get(id + 'Panel').hidden = display.panel !== id;
    }
    get('collapsePanel').hidden = !display.panel;
    get('triadSource').value = triads.linked ? 'Key' : 'Custom';
    get('triadRoot').disabled = triads.linked;
    for (const [id, field] of Object.entries(fields)) get(id).value = triads[field];
    for (const field of Object.keys(choices)) {
      for (const button of get(field).querySelectorAll('[data-choice]')) {
        button.setAttribute('aria-pressed', triads[field].includes(button.dataset.choice));
      }
    }
    get('reference').value = display.reference;
    for (const id of ['mode', 'colorMode', 'color']) get(id).value = custom[id];
    get('color').hidden = custom.colorMode !== 'Custom';
    get('clear').disabled = !custom.additions.size;
    get('restore').disabled = !custom.exclusions.size;
    get('reset').disabled = !custom.additions.size && !custom.exclusions.size;
    get('count').value = `${custom.additions.size} added · ${custom.exclusions.size} excluded`;
    get('merge').textContent = custom.merged
      ? `Transposition merged ${custom.merged} overlapping edits. Exclusions take priority.` : '';
    get('symbols').textContent = [layers.triads && '○ Triad', layers.chords && '◌ Chord', layers.custom && '◆ Added note'].filter(Boolean).join('   ·   ');
    get('help').textContent = layers.custom
      ? 'Tap a blank or faded position to add, a visible note to exclude, or tap again to undo. Arrow keys move, Enter or Space edits.'
      : 'Custom is off. Enable it to show and edit manual changes.';
  };
}
