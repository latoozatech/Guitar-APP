import { interval } from './fretboard.js';

const naturals = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const letters = Object.keys(naturals);
export const roots = new Map(Object.entries({
  C: 0, 'C♯': 1, 'D♭': 1, D: 2, 'D♯': 3, 'E♭': 3, E: 4, F: 5,
  'F♯': 6, 'G♭': 6, G: 7, 'G♯': 8, 'A♭': 8, A: 9, 'A♯': 10, 'B♭': 10, B: 11
}));

const degrees = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
export const scales = new Map([
  ['Major pentatonic', { family: 'Major', offsets: [0, 2, 4, 7, 9] }],
  ['Minor pentatonic', { family: 'Minor', offsets: [0, 3, 5, 7, 10] }],
  ['Major', { family: 'Major', offsets: [0, 2, 4, 5, 7, 9, 11] }],
  ['Natural minor', { family: 'Minor', offsets: [0, 2, 3, 5, 7, 8, 10] }],
  ['Minor blues', { family: 'Minor', offsets: [0, 3, 5, 6, 7, 10] }]
]);

export function deriveScale({ root, scale, tonality }, referenceQuality) {
  const { offsets, family } = scales.get(scale);
  const harmony = tonality === 'Auto' ? family : tonality;
  const tonic = roots.get(root);
  const tones = degrees.map((degree, offset) => {
    if (offset === 8 && referenceQuality === 'Augmented') degree = '♯5';
    const pc = (tonic + offset) % 12;
    // The degree determines the letter even when an enharmonic name is shorter.
    const letter = letters[(letters.indexOf(root[0]) + Number(degree.at(-1)) - 1) % 7];
    const alteration = (pc - naturals[letter] + 18) % 12 - 6;
    const name = letter + (alteration < 0 ? '♭' : '♯').repeat(Math.abs(alteration));
    return { degree, offset, name, pc, member: offsets.includes(offset),
      spelledPitch: naturals[letter] + alteration };
  });
  return {
    harmony, members: tones.filter(tone => tone.member),
    describe(note) {
      const tone = tones[interval(tonic, note.midi)];
      // B♯3 and C4 share MIDI 60 but use different written octaves.
      return { ...tone, octave: (note.midi - tone.spelledPitch) / 12 - 1 };
    }
  };
}

export function labelsFor(tone, mode) {
  if (mode === 'Both') return [tone.name, tone.degree];
  if (mode === 'Colors') return [];
  return [mode === 'Notes' ? tone.name : tone.degree];
}
