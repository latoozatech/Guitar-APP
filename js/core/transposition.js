import { byId, position, fretCount } from './fretboard.js';
import { roots } from './scales.js';

export function transpose(custom, from, to) {
  if (custom.mode !== 'Transpose') return custom;
  // Shortest signed movement, with a tritone moving up.
  const delta = (roots.get(to) - roots.get(from) + 17) % 12 - 5;
  function move(id) {
    const note = byId.get(id);
    let fret = note.fret + delta;
    if (fret < 0) fret += 12;
    if (fret > fretCount) fret -= 12;
    return position(note.string, fret).id;
  }
  const exclusions = new Set([...custom.exclusions].map(move));
  const additions = new Set([...custom.additions].map(move).filter(id => !exclusions.has(id)));
  const merged = custom.additions.size + custom.exclusions.size - additions.size - exclusions.size;
  return { ...custom, additions, exclusions, merged };
}
