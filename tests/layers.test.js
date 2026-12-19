import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, update } from '../js/state/app-state.js';
import { triadShapes, inversions, groups } from '../js/core/triads.js';
import { byId, positions } from '../js/core/fretboard.js';
import { roots } from '../js/core/scales.js';
import { compose } from '../js/rendering/layer-compositor.js';

const act = (state, type, value) => update(state, { type, value });
const triad = (state, field, choice) => act(state, 'triad', { field, choice });
const tap = (state, id) => act(state, 'toggle', id);
const read = (state, id) => compose(state).describe(byId.get(id));

test('AT-16: 576 combinations, exact tones, practical span and lowest sounding pitch', () => {
  const formulas = { Major: [0, 4, 7], Minor: [0, 3, 7], Diminished: [0, 3, 6], Augmented: [0, 4, 8] };
  const keys = new Map([...roots].map(([key, pc]) => [pc, key]));
  let count = 0;
  for (const [quality, intervals] of Object.entries(formulas)) {
    for (const [pc, root] of keys) {
      for (const group of ['123', '234', '345', '456']) {
        for (const [index, inversion] of ['Root', 'First', 'Second'].entries()) {
          const shapes = triadShapes({ root, quality, stringGroups: [group], selectedInversions: [inversion] });
          assert.ok(shapes.length);
          count++;
          for (const { notes } of shapes) {
            assert.equal(notes.map(n => n.string).join(''), group);
            assert.deepEqual(notes.map(n => (n.midi + 12 - pc) % 12).sort(), intervals);
            const pitches = notes.map(n => n.midi);
            const frets = notes.map(n => n.fret);
            assert.equal(Math.min(...pitches) % 12, (pc + intervals[index]) % 12);
            assert.ok(Math.max(...pitches) - Math.min(...pitches) < 12);
            assert.ok(Math.max(...frets) - Math.min(...frets) <= 4);
          }
        }
      }
    }
  }
  assert.equal(count, 576);
  assert.deepEqual(triadShapes(initialState().triads)[0].notes.map(n => n.id), ['s1-f0', 's2-f1', 's3-f2']);
});

test('startup is empty and any position can immediately be added', () => {
  const initial = initialState();
  const board = compose(initial);
  assert.equal(board.shapes.length, 0);
  assert.ok(positions.every(note => board.describe(note).opacity === 0));
  const edited = tap(initial, 's1-f5');
  assert.ok(read(edited, 's1-f5').added);
  assert.equal(read(edited, 's1-f8').opacity, 0);
  assert.equal(read(act(edited, 'showScale', true), 's1-f8').opacity, 1);
});

test('AT-11/12/33/34: manual precedence, bypass, restoration and independent clears', () => {
  let state = act(act(act(initialState(), 'showScale', true), 'showPatterns', true), 'triads', true);
  const automatic = 's3-f2', blank = 's1-f1';
  state = tap(tap(state, automatic), blank);
  assert.equal(read(state, automatic).opacity, 0);
  assert.equal(read(state, automatic).triad, true);
  assert.equal(read(state, blank).added, true);
  assert.equal(read(tap(state, automatic), automatic).opacity, 1);
  assert.equal(read(tap(state, blank), blank).opacity, 0);
  const bypass = act(state, 'custom', false);
  assert.equal(read(bypass, automatic).opacity, 1);
  assert.equal(read(bypass, blank).opacity, 0);
  assert.deepEqual(act(bypass, 'custom', true), state);
  assert.deepEqual(act(state, 'clear').custom.exclusions, new Set([automatic]));
  assert.deepEqual(act(state, 'restore').custom.additions, new Set([blank]));
  assert.deepEqual(act(state, 'reset').custom, initialState().custom);
  const none = act(state, 'pattern', 'None');
  assert.equal(read(none, 's1-f5').opacity, .15);
  const added = tap(none, 's1-f5');
  assert.equal(read(added, 's1-f5').added, true);
  assert.deepEqual(act(added, 'scale', 'Major').custom, added.custom);
  assert.deepEqual(compose(added).shapes, compose(none).shapes);
});

test('AT-13/14: shortest key change, both ends, octave wrap, reported merges and exclusion priority', () => {
  const hidden = act(act(initialState(), 'showScale', false), 'showPatterns', false);
  const edits = tap(tap(hidden, 's1-f0'), 's6-f24');
  assert.deepEqual(act(edits, 'root', 'B').custom, edits.custom);
  const moving = act(edits, 'mode', 'Transpose');
  assert.deepEqual([...act(moving, 'root', 'B').custom.additions], ['s1-f2', 's6-f14']);
  assert.deepEqual([...act(moving, 'root', 'G').custom.additions], ['s1-f10', 's6-f22']);
  assert.deepEqual([...act(moving, 'root', 'D♯').custom.additions], ['s1-f6', 's6-f18']);
  const mixed = tap(act(moving, 'showScale', true), 's6-f12');
  const result = act(mixed, 'root', 'B').custom;
  assert.equal(result.merged, 1);
  assert.deepEqual([...result.exclusions], ['s6-f14']);
  assert.deepEqual([...result.additions], ['s1-f2']);
});

test('AT-17/29: independent root, relinking and interval reference preserve membership', () => {
  let state = act(initialState(), 'triads', true);
  state = triad(triad(state, 'linked', false), 'root', 'C');
  assert.equal(state.music.root, 'A');
  state = triad(state, 'quality', 'Augmented');
  const before = compose(state);
  const after = compose(act(state, 'reference', 'Triad'));
  assert.equal(after.describe(byId.get('s1-f4')).tone.degree, '♯5');
  assert.equal(after.describe(byId.get('s1-f4')).tone.name, 'G♯');
  for (const note of positions) {
    assert.equal(before.describe(note).opacity, after.describe(note).opacity);
    assert.equal(before.describe(note).triad, after.describe(note).triad);
  }
  state = act(state, 'root', 'G');
  assert.equal(state.triads.root, 'C');
  assert.equal(triad(state, 'linked', true).triads.root, 'G');
});

test('AT-26/35/36: independent multiple selections, All/None, tabs and visibility', () => {
  let state = act(initialState(), 'triads', true);
  state = triad(triad(state, 'stringGroups', '456'), 'selectedInversions', 'Second');
  const shapes = compose(state).triads;
  assert.deepEqual(new Set(shapes.map(s => s.group)), new Set(['123', '456']));
  assert.deepEqual(new Set(shapes.map(s => s.inversion)), new Set(['Root', 'Second']));
  const hidden = act(state, 'triads', false);
  assert.equal(compose(hidden).triads.length, 0);
  assert.deepEqual(act(hidden, 'triads', true), state);
  assert.deepEqual(act(act(state, 'panel', 'triads'), 'panel', 'custom').triads, state.triads);
  for (const [field, choices] of [['stringGroups', groups], ['selectedInversions', inversions]]) {
    const none = triad(state, field, 'None');
    assert.equal(compose(none).triads.length, 0);
    assert.deepEqual(triad(none, field, 'All').triads[field], choices);
  }
});
