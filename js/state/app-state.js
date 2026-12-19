import { byId, fretCount } from '../core/fretboard.js';
import { roots, scales } from '../core/scales.js';
import { initialPatterns, switchSystem, changePatterns } from './pattern-state.js';

export function initialState() {
  return {
    music: { root: 'A', scale: 'Minor pentatonic', tonality: 'Auto' },
    display: { labels: 'Intervals' },
    layers: { scale: true, patterns: true },
    patterns: initialPatterns('Minor pentatonic'),
    instrument: { first: 0, last: fretCount, spacing: 'uniform' },
    custom: { additions: new Set() }
  };
}

export function update(state, { type, value }) {
  const instrument = { ...state.instrument };
  switch (type) {
    case 'root':
    case 'scale':
    case 'tonality':
      if (type === 'root' && !roots.has(value)) return state;
      if (type === 'scale' && !scales.has(value)) return state;
      if (type === 'tonality' && !['Auto', 'Major', 'Minor'].includes(value)) return state;
      return { ...state, music: { ...state.music, [type]: value },
        patterns: type === 'scale' ? switchSystem(state.patterns, value) : state.patterns };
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
    case 'toggle':
    case 'clear': {
      const additions = new Set(state.custom.additions);
      if (type === 'clear') additions.clear();
      else if (!byId.has(value)) return state;
      else if (!additions.delete(value)) additions.add(value);
      return { ...state, custom: { ...state.custom, additions } };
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
