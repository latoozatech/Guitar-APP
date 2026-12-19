import { deriveScale } from '../core/scales.js';
import { patternView, noteOpacity } from '../core/patterns.js';
import { triadShapes } from '../core/triads.js';

export function compose(state) {
  const scale = deriveScale(state.music);
  const reference = state.display.reference === 'Triad'
    ? deriveScale({ ...state.music, root: state.triads.root }, state.triads.quality) : scale;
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
    const opacity = hidden ? 0 : added || triad ? 1 : noteOpacity(state, active, id, member);
    return { tone: reference.describe(note), opacity, triad, added, excluded: hidden,
      scaleNote: member && (state.layers.scale || active.has(id)) };
  }
  return { shapes, triads, describe, excluded, harmony: scale.harmony, legend: scale.members.map(tone =>
    reference.describe({ midi: 60 + tone.pc })) };
}
