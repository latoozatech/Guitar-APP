import test from 'node:test';
import assert from 'node:assert/strict';
import { chordName, choices, currentChord, diagram, library, suggestions } from '../js/core/chords.js';
import { roots } from '../js/core/scales.js';
import { byId, positions } from '../js/core/fretboard.js';
import { compose } from '../js/rendering/layer-compositor.js';
import { initialState, update } from '../js/state/app-state.js';

const act = (state, type, value) => update(state, { type, value });
const set = (state, field, choice) => act(state, 'chord', { field, choice });
const pick = (state, record) => set(state, 'voicing', record.id);

test('AT-28: harmony follows major or natural minor independently of practice scale', () => {
  const music = initialState().music;
  const names = options => suggestions(options).map(c => c.roman + ' ' + chordName(c));
  assert.deepEqual(names(music), ['i Am', 'ii° B°', 'III C', 'iv Dm', 'v Em', 'VI F', 'VII G']);
  assert.deepEqual(names({ ...music, root: 'C', tonality: 'Major' }),
    ['I C', 'ii Dm', 'iii Em', 'IV F', 'V G', 'vi Am', 'vii° B°']);
  for (const [root, pc] of roots) {
    for (const tonality of ['Major', 'Minor']) {
      const major = tonality === 'Major';
      const offsets = major ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10];
      const numerals = major ? 'I ii iii IV V vi vii°' : 'i ii° III iv v VI VII';
      const chords = suggestions({ ...music, root, tonality });
      assert.equal(chords.map(c => c.roman).join(' '), numerals);
      assert.deepEqual(chords.map(c => c.pc), offsets.map(n => (pc + n) % 12));
    }
  }
});

test('AT-18: all records contain exact tones, legal frets and consistent fingers and barres', () => {
  const expected = {
    Major: [0, 4, 7], Minor: [0, 3, 7], Diminished: [0, 3, 6], Augmented: [0, 4, 8],
    'Dominant 7': [0, 4, 7, 10], 'Minor 7': [0, 3, 7, 10], 'Major 7': [0, 4, 7, 11],
    Sus2: [0, 2, 7], Sus4: [0, 5, 7], Power: [0, 7]
  };
  const coverage = new Map();
  for (const record of library.values()) {
    const { strings, start } = diagram(record);
    const tones = new Set();
    assert.equal(strings.length, 6);
    assert.equal(record.fingers.length, 6);
    for (const [i, { string, fret, finger, note }] of strings.entries()) {
      assert.equal(string, 6 - i);
      assert.equal(fret, record.frets[i]);
      assert.ok(Number.isInteger(fret) && fret >= -1 && fret <= 24);
      if (fret <= 0) assert.equal(finger, fret);
      if (fret === -1) {
        assert.equal(note, null);
        continue;
      }
      assert.equal(note.id, `s${string}-f${fret}`);
      const pitch = [40, 45, 50, 55, 59, 64][i] + fret;
      assert.equal(note.midi, pitch);
      tones.add((pitch - record.pc + 12) % 12);
      if (fret > 0) {
        assert.ok(fret >= start && fret < start + 5);
        assert.ok(finger >= 1 && finger <= 4);
        const first = record.fingers.indexOf(finger);
        assert.equal(record.frets[first], fret);
        assert.ok(record.frets.slice(first, i).every(f => f >= fret));
      }
    }
    assert.deepEqual(tones, new Set(expected[record.quality]), record.id);
    const key = record.pc + record.quality;
    coverage.set(key, (coverage.get(key) ?? 0) + 1);
  }
  assert.equal(coverage.size, 120);
  assert.ok([...coverage.values()].every(n => n >= 2));
});

test('AT-18/20: every diagram produces exactly its unmuted positions on the isolated board', () => {
  let state = act(act(act(initialState(), 'showScale', false), 'showPatterns', false), 'chords', true);
  state = set(state, 'source', 'Custom');
  for (const record of library.values()) {
    const root = [...roots].find(([, pc]) => pc === record.pc)[0];
    const configured = set(set(state, 'root', root), 'quality', record.quality);
    const view = compose(pick(configured, record));
    const shown = positions.filter(n => view.describe(n).opacity === 1).map(n => n.id);
    const expected = record.frets.flatMap((f, i) => f < 0 ? [] : [`s${6 - i}-f${f}`]);
    assert.deepEqual(shown, expected.reverse(), record.id);
  }
});

test('AT-19/26: filters, multiple voicings, independent custom root, hide, remove and clear', () => {
  const state = act(initialState(), 'chords', true);
  const [open, barre] = choices(state);
  assert.deepEqual(open.frets, [-1, 0, 2, 2, 1, 0]);
  assert.ok(choices(set(state, 'filter', 'Barre')).includes(barre));
  assert.ok(choices(set(state, 'filter', 'Open')).includes(open));
  assert.ok(!choices(set(state, 'region', '6–11')).includes(open));
  assert.ok(!choices(set(act(state, 'first', 1), 'region', 'Visible range')).includes(open));
  const two = pick(pick(state, open), barre);
  const custom = set(set(two, 'source', 'Custom'), 'root', 'D');
  assert.equal(currentChord(custom).root, 'D');
  assert.equal(custom.music.root, 'A');
  const three = pick(custom, choices(custom)[0]);
  assert.equal(three.chords.selected.size, 3);
  assert.equal(pick(three, open).chords.selected.size, 2);
  const hidden = act(three, 'chords', false);
  assert.deepEqual(hidden.chords, three.chords);
  assert.ok(!compose(hidden).describe(byId.get('s1-f0')).chord);
  assert.equal(set(three, 'clear').chords.selected.size, 0);
  for (const field of ['patterns', 'triads', 'custom', 'music']) assert.deepEqual(three[field], state[field]);
});

test('AT-20/29/33: overlapping triad, chord, exclusion and enharmonic reference', () => {
  let state = act(act(act(initialState(), 'showScale', true), 'triads', true), 'chords', true);
  state = pick(state, choices(state)[0]);
  const note = byId.get('s3-f2');
  const shared = compose(state).describe(note);
  assert.ok(shared.triad && shared.chord && shared.scaleNote);
  assert.equal(compose(act(state, 'toggle', note.id)).describe(note).opacity, 0);
  state = set(act(act(state, 'root', 'F♯'), 'tonality', 'Major'), 'degree', 6);
  assert.equal(currentChord(state).root, 'E♯');
  const before = compose(state);
  const after = compose(act(state, 'reference', 'Chord'));
  assert.equal(after.describe(byId.get('s1-f1')).tone.degree, '1');
  for (const n of positions) assert.equal(before.describe(n).opacity, after.describe(n).opacity);
});
