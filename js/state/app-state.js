import { byId, fretCount } from '../core/fretboard.js';

export function initialState() {
  return {
    instrument: { first: 0, last: fretCount, spacing: 'uniform' },
    custom: { additions: new Set() }
  };
}

export function update(state, { type, value }) {
  const instrument = { ...state.instrument };
  switch (type) {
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
