export const tuning = Object.freeze({ 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 });
export const fretCount = 24;
const names = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

export function pitchClass(midi) {
  if (!Number.isInteger(midi) || midi < 0 || midi > 127) throw new RangeError('Invalid MIDI pitch');
  return midi % 12;
}

export function interval(root, pitch) {
  return (pitchClass(pitch) - pitchClass(root) + 12) % 12;
}

export function position(string, fret) {
  if (!Number.isInteger(string) || !tuning[string] ||
      !Number.isInteger(fret) || fret < 0 || fret > fretCount) {
    throw new RangeError('Invalid string or fret');
  }
  const midi = tuning[string] + fret;
  const pc = pitchClass(midi);
  return Object.freeze({
    id: `s${string}-f${fret}`, string, fret, midi, pitchClass: pc,
    name: names[pc], octave: Math.floor(midi / 12) - 1
  });
}

export const positions = Object.keys(tuning).flatMap(string =>
  Array.from({ length: fretCount + 1 }, (_, fret) => position(Number(string), fret))
);
export const byId = new Map(positions.map(note => [note.id, note]));
