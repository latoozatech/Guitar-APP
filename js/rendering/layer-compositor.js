import { deriveScale } from '../core/scales.js';
import { patternView, noteOpacity } from '../core/patterns.js';
import { triadShapes } from '../core/triads.js';
import { currentChord, diagram, library } from '../core/chords.js';

export function compose(state) {
  const scale = deriveScale(state.music);
  const source = state.display.reference === 'Chord' ? currentChord(state)
    : state.display.reference === 'Triad' ? state.triads : null;
  const reference = source
    ? deriveScale({ ...state.music, root: source.root }, source.quality, source.pc) : scale;
  const chordNotes = new Set();
  if (state.layers.chords) {
    for (const key of state.chords.selected.keys()) {
      for (const { note } of diagram(library.get(key)).strings) if (note) chordNotes.add(note.id);
    }
  }
  const { active, shapes } = patternView(state);
  const triads = state.layers.triads ? triadShapes(state.triads) : [];
  const members = new Set(triads.flatMap(shape => shape.notes.map(n => n.id)));
  const excluded = id => state.layers.custom && state.custom.exclusions.has(id);
  function describe(note) {
    const { id } = note;
    const member = scale.describe(note).member;
    const added = state.layers.custom && state.custom.additions.has(id);
    const triad = members.has(id);
    const hidden = excluded(id);
    const chord = chordNotes.has(id);
    const highlighted = note.pitchClass === state.display.highlight && !hidden;
    const opacity = hidden ? 0 : added || triad || chord || highlighted ? 1 : noteOpacity(state, active, id, member);
    return { tone: reference.describe(note), opacity, highlighted, triad, chord, added, excluded: hidden,
      scaleNote: member && (state.layers.scale || active.has(id)) };
  }
  return { shapes, triads, describe, excluded, harmony: scale.harmony, legend: scale.members.map(tone =>
    reference.describe({ midi: 60 + tone.pc })) };
}
