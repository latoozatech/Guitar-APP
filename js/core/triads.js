import { positions } from './fretboard.js';
import { roots } from './scales.js';

export const qualities = new Map([
  ['Major', [0, 4, 7]], ['Minor', [0, 3, 7]],
  ['Diminished', [0, 3, 6]], ['Augmented', [0, 4, 8]]
]);
export const inversions = ['Root', 'First', 'Second'];
export const groups = ['123', '234', '345', '456'];
const maxSpan = 4;

export function triadShapes({ root, quality, stringGroups, selectedInversions }) {
  const tones = qualities.get(quality).map(offset => (roots.get(root) + offset) % 12);
  const candidates = positions.filter(note => tones.includes(note.pitchClass));
  const shapes = [];
  for (const group of stringGroups) {
    const rows = [...group].map(number => candidates.filter(n => n.string === Number(number)));
    for (const high of rows[0]) for (const middle of rows[1]) {
      if (Math.abs(high.fret - middle.fret) > maxSpan || high.pitchClass === middle.pitchClass) continue;
      for (const low of rows[2]) {
        const notes = [high, middle, low];
        if (new Set(notes.map(n => n.pitchClass)).size !== 3) continue;
        const frets = notes.map(n => n.fret);
        if (Math.max(...frets) - Math.min(...frets) > maxSpan) continue;
        // Close voicings fit inside an octave. Classify by sounding pitch.
        const pitches = notes.map(n => n.midi);
        const bass = Math.min(...pitches);
        if (Math.max(...pitches) - bass >= 12) continue;
        const inversion = inversions[tones.indexOf(bass % 12)];
        if (selectedInversions.includes(inversion)) shapes.push({ notes, inversion, group });
      }
    }
  }
  return shapes;
}
