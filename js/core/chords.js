import { templates } from '../data/chord-library.js';
import { roots, deriveScale } from './scales.js';
import { qualities } from './triads.js';
import { position, fretCount } from './fretboard.js';

export const formulas = new Map([...qualities,
  ['Dominant 7', [0, 4, 7, 10]], ['Major 7', [0, 4, 7, 11]], ['Minor 7', [0, 3, 7, 10]],
  ['Sus2', [0, 2, 7]], ['Sus4', [0, 5, 7]], ['Power', [0, 7]]
]);
const suffixes = { Major: '', Minor: 'm', Diminished: '°', Augmented: '+',
  'Dominant 7': '7', 'Major 7': 'maj7', 'Minor 7': 'm7', Sus2: 'sus2', Sus4: 'sus4', Power: '5' };

export function chordName({ root, quality }) {
  return root + suffixes[quality];
}

export function suggestions(music) {
  const major = deriveScale(music).harmony === 'Major';
  const { members } = deriveScale({ ...music, scale: major ? 'Major' : 'Natural minor' });
  return members.map(({ name, pc }, index) => {
    const tones = [0, 2, 4].map(step => (members[(index + step) % 7].pc - pc + 12) % 12);
    const quality = [...qualities].find(([, offsets]) => offsets.every((v, i) => tones[i] === v))[0];
    const numeral = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][index];
    const roman = quality === 'Major' ? numeral : numeral.toLowerCase() + (quality === 'Diminished' ? '°' : '');
    return { root: name, pc, quality, roman };
  });
}

export function currentChord({ music, chords }) {
  if (chords.source === 'Key') return suggestions(music)[chords.degree];
  return { root: chords.root, pc: roots.get(chords.root), quality: chords.quality };
}

function generate(pc, quality) {
  const result = [];
  for (const [base, shape, open, shifted, family] of templates[quality]) {
    const start = (pc - roots.get(base) + 12) % 12;
    for (let shift = start; shift <= fretCount; shift += 12) {
      if (shift && !shifted) break;
      const frets = [...shape].map(c => c === 'x' ? -1 : Number(c) + shift);
      if (Math.max(...frets) > fretCount) break;
      const fingers = [...(shift ? shifted : open)].map(c => c === 'x' ? -1 : Number(c));
      const played = frets.filter(f => f >= 0);
      const used = fingers.filter(f => f > 0);
      const tags = [];
      if (played.includes(0)) tags.push('Open');
      if (shifted) tags.push('Movable');
      if (new Set(used).size < used.length) tags.push('Barre');
      if (played.length <= 3 || shape === 'xx0003') tags.push('Partial');
      if (family) tags.push(family);
      const id = [pc, quality, ...frets].join('/');
      result.push({ id, pc, quality, frets, fingers, tags, family, movable: Boolean(shifted),
        lowest: Math.min(...played), highest: Math.max(...played) });
    }
  }
  return result.sort((a, b) => a.lowest - b.lowest || b.highest - a.highest);
}

export const library = new Map();
for (let pc = 0; pc < 12; pc++) {
  for (const quality of formulas.keys()) {
    for (const record of generate(pc, quality)) library.set(record.id, record);
  }
}

export const filters = ['All', 'Open', 'Barre', 'Movable', 'Partial', ...'CAGED'];
export const regions = ['All', '0–5', '6–11', '12–17', '18–24', 'Visible range'];

export function choices(state) {
  const { pc, quality } = currentChord(state);
  const { filter, region } = state.chords;
  const { first, last } = state.instrument;
  return [...library.values()].filter(v => {
    if (v.pc !== pc || v.quality !== quality || (filter !== 'All' && !v.tags.includes(filter))) return false;
    if (region === 'Visible range') return v.lowest >= first && v.highest <= last;
    if (region === 'All') return true;
    const [low, high] = region.split('–').map(Number);
    return v.lowest >= low && v.lowest <= high;
  });
}

// The diagram and overlay share the same explicit string order and mute rule.
export function diagram(record) {
  const start = Math.max(1, record.lowest);
  return { start, strings: record.frets.map((fret, index) => ({
    string: 6 - index, fret, finger: record.fingers[index],
    note: fret < 0 ? null : position(6 - index, fret)
  })) };
}
