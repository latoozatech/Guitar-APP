import test from 'node:test';
import assert from 'node:assert/strict';
import { deriveScale, labelsFor, roots } from '../js/core/scales.js';
import { position, positions } from '../js/core/fretboard.js';
import { initialState, update } from '../js/state/app-state.js';

const formulas = {
  'Major pentatonic': [0, 2, 4, 7, 9],
  'Minor pentatonic': [0, 3, 5, 7, 10],
  Major: [0, 2, 4, 5, 7, 9, 11],
  'Natural minor': [0, 2, 3, 5, 7, 8, 10],
  'Minor blues': [0, 3, 5, 6, 7, 10]
};
const derive = (root, scale, tonality = 'Auto') => deriveScale({ root, scale, tonality });

test('AT-03: A minor pentatonic and blues degrees', () => {
  const pairs = scale => derive('A', scale).members.map(t => [t.name, t.degree]);
  const pentatonic = [['A', '1'], ['C', '♭3'], ['D', '4'], ['E', '5'], ['G', '♭7']];
  assert.deepEqual(pairs('Minor pentatonic'), pentatonic);
  assert.deepEqual(pairs('Minor blues'), pentatonic.toSpliced(3, 0, ['E♭', '♭5']));
});

test('AT-04: all 60 scale/key pairs plus enharmonic aliases across every position', () => {
  const natural = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function readPitch(name) {
    return [...name.slice(1)].reduce((sum, sign) => sum + (sign === '♯' ? 1 : -1), natural[name[0]]);
  }
  assert.equal(new Set(roots.values()).size, 12);
  for (const root of roots.keys()) {
    for (const [name, offsets] of Object.entries(formulas)) {
      const scale = derive(root, name);
      const expected = offsets.map(n => (readPitch(root) + n) % 12);
      assert.deepEqual(scale.members.map(t => t.pc), expected);
      assert.equal(scale.members[0].name, root);
      for (const note of positions) {
        const tone = scale.describe(note);
        assert.equal(tone.member, expected.includes(note.pitchClass));
        assert.equal(readPitch(tone.name) + 12 * (tone.octave + 1), note.midi);
      }
    }
  }
});

test('degree spelling and written octave boundaries', () => {
  for (const [root, name, expected] of [
    ['A', 'Major', 'A B C♯ D E F♯ G♯'],
    ['B♭', 'Major', 'B♭ C D E♭ F G A'],
    ['C', 'Natural minor', 'C D E♭ F G A♭ B♭'],
    ['F♯', 'Major', 'F♯ G♯ A♯ B C♯ D♯ E♯'],
    ['D♭', 'Minor blues', 'D♭ F♭ G♭ A♭♭ A♭ C♭']
  ]) assert.equal(derive(root, name).members.map(t => t.name).join(' '), expected);
  const bSharp = derive('C♯', 'Major').describe(position(3, 5));
  assert.equal(bSharp.name + bSharp.octave, 'B♯3');
});

test('AT-28: tonality follows family or overrides harmony alone', () => {
  for (const name of Object.keys(formulas)) {
    const auto = derive('C', name);
    assert.equal(auto.harmony, name.startsWith('Major') ? 'Major' : 'Minor');
    for (const explicit of ['Major', 'Minor']) {
      const result = derive('C', name, explicit);
      assert.equal(result.harmony, explicit);
      assert.deepEqual(result.members, auto.members);
    }
  }
});

test('AT-15: label modes and music controls preserve selections', () => {
  let state = update(initialState(), { type: 'showScale', value: true });
  state = update(state, { type: 'toggle', value: 's1-f5' });
  const tone = deriveScale(state.music).describe(position(1, 5));
  for (const [value, expected] of Object.entries({ Notes: ['A'], Intervals: ['1'], Both: ['A', '1'], Colors: [] })) {
    state = update(state, { type: 'labels', value });
    assert.deepEqual(labelsFor(tone, state.display.labels), expected);
  }
  for (const [type, value] of [['root', 'B♭'], ['scale', 'Major'], ['tonality', 'Minor'], ['showScale', false]]) {
    state = update(state, { type, value });
    assert.deepEqual([...state.custom.exclusions], ['s1-f5']);
    assert.equal(update(state, { type, value: 'invalid' }), state);
  }
  assert.equal(state.layers.scale, false);
  assert.equal(deriveScale(state.music).describe(position(1, 5)).degree, '7');
});
