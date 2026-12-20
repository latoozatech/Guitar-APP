import { fretCount } from '../core/fretboard.js';
import { defaults, validate } from './preferences.js';
import { initialChords, updateChords, followKey } from './chords.js';
import { transpose } from '../core/transposition.js';
import { initialTriads, updateTriads, updateCustom } from './layers.js';
import { roots, scales } from '../core/scales.js';
import { initialPatterns, switchSystem, changePatterns } from './pattern-state.js';

export function initialState(preferences = defaults) {
  return {
    music: { root: 'A', scale: 'Minor pentatonic', tonality: 'Auto' },
    preferences,
    display: { labels: 'Intervals', reference: 'Scale', panel: null, fullscreen: false, highlight: null },
    layers: { scale: false, patterns: false, triads: false, chords: false, custom: true },
    chords: initialChords(),
    triads: initialTriads(),
    patterns: initialPatterns('Minor pentatonic'),
    instrument: { first: 0, last: fretCount, spacing: 'uniform', zoom: 100 },
    custom: { additions: new Set(), exclusions: new Set(), mode: 'Keep Position',
      colorMode: 'Interval', color: preferences.customFill, merged: 0 }
  };
}

export function update(state, { type, value }) {
  const instrument = { ...state.instrument };
  switch (type) {
    case 'resetView': {
      const defaults = initialState(state.preferences);
      return { ...state, instrument: defaults.instrument,
        display: { ...defaults.display, fullscreen: state.display.fullscreen },
        layers: { ...defaults.layers, custom: !state.custom.additions.size && !state.custom.exclusions.size } };
    }
    case 'appearance': {
      const preferences = validate({ ...state.preferences, ...value });
      return { ...state, preferences, custom: { ...state.custom, color: preferences.customFill } };
    }
    case 'fullscreen':
      return { ...state, display: { ...state.display, fullscreen: Boolean(value) } };
    case 'highlight':
      if (value !== null && (!Number.isInteger(value) || value < 0 || value > 11)) return state;
      return { ...state, display: { ...state.display, highlight: value } };
    case 'zoom':
      if (![75, 85, 90, 100, 125, 150, 175, 200].includes(value)) return state;
      break;
    case 'root':
    case 'scale':
    case 'tonality': {
      if (type === 'root' && !roots.has(value)) return state;
      if (type === 'scale' && !scales.has(value)) return state;
      if (type === 'tonality' && !['Auto', 'Major', 'Minor'].includes(value)) return state;
      const music = { ...state.music, [type]: value };
      return { ...state, music, chords: followKey(state.chords, music),
        custom: type === 'root' ? transpose(state.custom, state.music.root, value) : state.custom,
        triads: type === 'root' && state.triads.linked ? { ...state.triads, root: value } : state.triads,
        patterns: type === 'scale' ? switchSystem(state.patterns, value) : state.patterns };
    }
    case 'showPatterns':
      if (typeof value !== 'boolean') return state;
      return { ...state, layers: { ...state.layers, patterns: value } };
    case 'system':
    case 'pattern':
    case 'notes':
    case 'boundaries':
    case 'style':
      return { ...state, patterns: changePatterns(state.patterns, state.music.scale, type, value) };
    case 'labels':
      if (!['Notes', 'Intervals', 'Both', 'Colors'].includes(value)) return state;
      return { ...state, display: { ...state.display, labels: value } };
    case 'showScale':
      if (typeof value !== 'boolean') return state;
      return { ...state, layers: { ...state.layers, scale: value } };
    case 'panel':
      if (!['triads', 'chords', 'custom'].includes(value)) return state;
      return { ...state, display: { ...state.display, panel: state.display.panel === value ? null : value } };
    case 'reference':
      if (!['Scale', 'Triad', 'Chord'].includes(value)) return state;
      return { ...state, display: { ...state.display, reference: value } };
    case 'chord':
      return { ...state, chords: updateChords(state, value?.field, value?.choice) };
    case 'chords':
    case 'triads':
    case 'custom':
      if (typeof value !== 'boolean') return state;
      return { ...state, layers: { ...state.layers, [type]: value } };
    case 'triad':
      return { ...state, triads: updateTriads(state.triads, value?.field, value?.choice, state.music.root) };
    case 'toggle':
    case 'clear':
    case 'restore':
    case 'reset':
    case 'mode':
    case 'colorMode':
    case 'color': {
      const custom = updateCustom(state, type, value);
      return custom === state.custom ? state : { ...state, custom };
    }
    case 'spacing':
      if (!['uniform', 'realistic'].includes(value)) return state;
      break;
    case 'first':
    case 'last':
      if (!Number.isInteger(value) || value < 0 || value > fretCount ||
          (type === 'first' ? value > instrument.last : value < instrument.first)) return state;
      break;
    default: return state;
  }
  instrument[type] = value;
  return { ...state, instrument };
}
