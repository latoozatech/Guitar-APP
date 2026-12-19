import test from 'node:test';
import assert from 'node:assert/strict';
import { positions, position, interval, pitchClass } from '../js/core/fretboard.js';
import { initialState, update } from '../js/state/app-state.js';
import { layout, minimumWidth } from '../js/rendering/geometry.js';

test('AT-01: independently verify every string, fret, MIDI pitch and label', () => {
  const notes = new Map(positions.map(note => [note.id, note]));
  assert.equal(positions.length, 150);
  assert.equal(notes.size, 150);
  const chromatic = 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ');
  for (const [index, open] of [40, 45, 50, 55, 59, 64].entries()) {
    const string = 6 - index;
    for (let fret = 0; fret <= 24; fret++) {
      const id = `s${string}-f${fret}`;
      const midi = open + fret;
      const pc = midi % 12;
      assert.deepEqual(notes.get(id), { id, string, fret, midi, pitchClass: pc,
        octave: Math.floor((midi - 12) / 12), name: chromatic[pc] });
    }
  }
});

test('pitch intervals wrap and invalid input is rejected', () => {
  assert.equal(interval(59, 60), 1);
  assert.equal(interval(64, 40), 0);
  assert.equal(interval(9, 0), 3);
  for (const value of [-1, 128, NaN, 0.5]) assert.throws(() => pitchClass(value), RangeError);
  for (const args of [[7, 0], [0, 1], [1, -1], [2, 25], [1, 2.5]]) {
    assert.throws(() => position(...args), RangeError);
  }
});

test('AT-02: all ranges tile without gaps, maintain minimum size and correct wire ratios', () => {
  for (const spacing of ['uniform', 'realistic']) {
    for (let first = 0; first <= 24; first++) {
      for (let last = first; last <= 24; last++) {
        for (const viewport of [320, 1024, 2560]) {
          const { columns, width } = layout({ first, last, spacing }, viewport);
          assert.equal(columns.length, last - first + 1);
          let edge = 0;
          for (const [i, cell] of columns.entries()) {
            assert.equal(cell.fret, first + i);
            assert.ok(Math.abs(cell.x - edge) < 1e-8);
            assert.ok(cell.width >= minimumWidth - 1e-8);
            assert.equal(cell.center, cell.x + cell.width / 2);
            if (i && cell.fret > 1) {
              const ratio = spacing === 'uniform' ? 1 : 2 ** (-1 / 12);
              assert.ok(Math.abs(cell.width / columns[i - 1].width - ratio) < 1e-8);
            }
            edge += cell.width;
          }
          assert.ok(Math.abs(edge - width) < 1e-8);
          if (last) assert.ok(width >= viewport - 1e-8);
        }
      }
    }
  }
});

test('all positions toggle independently and survive both spacings and range changes', () => {
  const original = initialState();
  let state = original;
  const act = (type, value) => { state = update(state, { type, value }); };
  act('showScale', false);
  act('showPatterns', false);
  for (const { id } of positions) act('toggle', id);
  assert.equal(original.custom.additions.size, 0);
  act('spacing', 'realistic');
  act('first', 12);
  act('last', 12);
  act('first', 0);
  act('last', 24);
  act('spacing', 'uniform');
  assert.deepEqual([...state.custom.additions], positions.map(note => note.id));
  act('toggle', 's1-f0');
  assert.equal(state.custom.additions.size, 149);
  assert.ok(state.custom.additions.has('s2-f5'));
  act('clear');
  act('showScale', true);
  act('showPatterns', true);
  assert.deepEqual(state, original);
});

test('ignore invalid actions and reversed ranges', () => {
  const state = update(initialState(), { type: 'first', value: 10 });
  for (const [type, value] of [['last', 9], ['first', -1], ['last', 25], ['spacing', 'x'], ['toggle', 's7-f2']]) {
    assert.equal(update(state, { type, value }), state);
  }
});
