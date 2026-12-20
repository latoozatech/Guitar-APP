import { roots } from '../core/scales.js';
import { library, formulas, filters, regions, currentChord, chordName, suggestions } from '../core/chords.js';

export function initialChords() {
  return { source: 'Key', degree: 0, root: 'A', quality: 'Minor', filter: 'All',
    region: 'All', fingers: true, selected: new Map(), parked: [] };
}

export function updateChords(state, field, value) {
  const { chords } = state;
  const valid = { source: ['Key', 'Custom'], degree: [0, 1, 2, 3, 4, 5, 6],
    root: [...roots.keys()], quality: [...formulas.keys()], filter: filters, region: regions, fingers: [true, false] };
  if (Object.hasOwn(valid, field) && valid[field].includes(value)) return { ...chords, [field]: value };
  if (field === 'clear') return { ...chords, selected: new Map(), parked: [] };
  if (field !== 'voicing' || !library.has(value)) return chords;
  const selected = new Map(chords.selected);
  if (!selected.delete(value)) {
    const current = currentChord(state);
    const record = library.get(value);
    if (record.pc !== current.pc || record.quality !== current.quality) return chords;
    selected.set(value, { title: chordName(current), degree: chords.source === 'Key' ? chords.degree : null,
      original: value });
  }
  return { ...chords, selected };
}

// Always match against the original shape so changing back restores the exact voicing.
export function followKey(chords, music) {
  if (!chords.selected.size && !chords.parked.length) return chords;
  const harmony = suggestions(music);
  const selected = new Map([...chords.selected].filter(([, item]) => item.degree === null));
  const parked = [];
  for (const item of [...chords.selected.values(), ...chords.parked]) {
    if (item.degree === null) continue;
    const target = harmony[item.degree];
    const original = library.get(item.original);
    const candidates = [...library.values()].filter(v => v.pc === target.pc && v.quality === target.quality && !selected.has(v.id));
    // Prefer identical string use and fret offsets, then the same family and nearest register.
    function cost(v) {
      const sameShape = original.frets.every((f, i) => f < 0 ? v.frets[i] < 0 :
        v.frets[i] >= 0 && v.frets[i] - v.lowest === f - original.lowest);
      return (sameShape ? 0 : v.family && v.family === original.family ? 30 : 60)
        + Math.abs(v.lowest - original.lowest);
    }
    const best = candidates.find(v => v.id === item.original) ?? candidates.sort((a, b) => cost(a) - cost(b))[0];
    if (best) selected.set(best.id, { ...item, title: chordName(target) });
    else parked.push(item);
  }
  return { ...chords, selected, parked };
}
