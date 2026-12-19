import { roots } from '../core/scales.js';
import { library, formulas, filters, regions, currentChord, chordName } from '../core/chords.js';

export function initialChords() {
  return { source: 'Key', degree: 0, root: 'A', quality: 'Minor', filter: 'All',
    region: 'All', fingers: true, selected: new Map() };
}

export function updateChords(state, field, value) {
  const { chords } = state;
  const valid = { source: ['Key', 'Custom'], degree: [0, 1, 2, 3, 4, 5, 6],
    root: [...roots.keys()], quality: [...formulas.keys()], filter: filters, region: regions, fingers: [true, false] };
  if (Object.hasOwn(valid, field) && valid[field].includes(value)) return { ...chords, [field]: value };
  if (field === 'clear') return { ...chords, selected: new Map() };
  if (field !== 'voicing' || !library.has(value)) return chords;
  const selected = new Map(chords.selected);
  if (!selected.delete(value)) {
    const current = currentChord(state);
    const record = library.get(value);
    if (record.pc !== current.pc || record.quality !== current.quality) return chords;
    selected.set(value, chordName(current));
  }
  return { ...chords, selected };
}
