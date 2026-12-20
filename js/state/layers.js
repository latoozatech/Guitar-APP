import { byId } from '../core/fretboard.js';
import { roots } from '../core/scales.js';
import { groups, inversions, qualities } from '../core/triads.js';
import { compose } from '../rendering/layer-compositor.js';

export function initialTriads() {
  return { root: 'A', quality: 'Minor', linked: true, selectedInversions: ['Root'],
    stringGroups: ['123'], display: 'Notes' };
}

export function updateTriads(triads, type, value, key) {
  if (type === 'linked' && typeof value === 'boolean') {
    return { ...triads, linked: value, root: value ? key : triads.customRoot ?? triads.root };
  }
  if (type === 'root' && !triads.linked && roots.has(value)) return { ...triads, root: value, customRoot: value };
  if (type === 'quality' && qualities.has(value)) return { ...triads, quality: value };
  if (type === 'display' && ['Notes', 'Connected Shapes'].includes(value)) return { ...triads, display: value };
  if (type !== 'selectedInversions' && type !== 'stringGroups') return triads;
  const choices = type === 'stringGroups' ? groups : inversions;
  if (value === 'All') return { ...triads, [type]: [...choices] };
  if (value === 'None') return { ...triads, [type]: [] };
  if (!choices.includes(value)) return triads;
  const selected = triads[type];
  return { ...triads, [type]: selected.includes(value) ? selected.filter(v => v !== value) : [...selected, value] };
}

export function updateCustom(state, type, value) {
  const { custom } = state;
  if (type === 'mode' && ['Keep Position', 'Transpose'].includes(value)) return { ...custom, mode: value };
  if (type === 'colorMode' && ['Interval', 'Custom'].includes(value)) return { ...custom, colorMode: value };
  if (type === 'color' && /^#[0-9a-f]{6}$/i.test(value)) return { ...custom, color: value };
  const additions = new Set(custom.additions);
  const exclusions = new Set(custom.exclusions);
  if (type === 'toggle' && byId.has(value) && state.layers.custom) {
    if (!additions.delete(value) && !exclusions.delete(value)) {
      const { opacity } = compose(state).describe(byId.get(value));
      if (opacity === 1) exclusions.add(value);
      else additions.add(value);
    }
  } else if (type === 'clear') additions.clear();
  else if (type === 'restore') exclusions.clear();
  else if (type === 'reset') {
    additions.clear();
    exclusions.clear();
  } else return custom;
  return { ...custom, additions, exclusions, merged: 0 };
}
