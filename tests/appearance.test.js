import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, ink, loadPreferences, savePreferences, validate } from '../js/state/preferences.js';
import { initialState, update } from '../js/state/app-state.js';
import { positions } from '../js/core/fretboard.js';
import { layout } from '../js/rendering/geometry.js';
import { compose } from '../js/rendering/layer-compositor.js';

test('AT-21/22/23: all colors round-trip independently without musical data', () => {
  const data = new Map();
  const host = { localStorage: { getItem: key => data.get(key), setItem: (k, v) => data.set(k, v) } };
  const prefs = { ...defaults, theme: 'Light', shape: 'Square', radius: 14 };
  for (let i = 0; i < 12; i++) prefs['interval-' + i] = '#' + String(i + 100000);
  for (let i = 0; i < 7; i++) prefs['pattern-' + i] = '#' + String(i + 200000);
  assert.ok(savePreferences({ ...prefs, music: { root: 'F' } }, host));
  assert.deepEqual(loadPreferences(host), prefs);
  assert.equal(ink('#000000'), '#ffffff');
  assert.notEqual(ink('#ffffff'), '#ffffff');
});

test('AT-38: legacy, malformed, unsupported and inaccessible storage', () => {
  const host = { get localStorage() { throw new Error('Unavailable'); } };
  assert.deepEqual(loadPreferences(host), defaults);
  assert.equal(savePreferences(defaults, host), false);
  assert.deepEqual(loadPreferences({ localStorage: { getItem: () => '{bad' } }), defaults);
  assert.deepEqual(validate({ theme: 'Light', version: 99 }), defaults);
  assert.deepEqual(validate({ version: 0, theme: 'Light', radius: 99, fade: -1, triad: 'red' }),
    { ...defaults, theme: 'Light' });
});

test('AT-27/36: appearance and fullscreen preserve selections, defaults and panels', () => {
  let state = initialState();
  for (const [type, value] of [['toggle','s1-f1'], ['toggle','s1-f5'], ['pattern','2'], ['panel','triads']]) {
    state = update(state, { type, value });
  }
  const changed = update(state, { type: 'appearance', value: { customFill: '#0044ff', theme: 'Light', fade: 30 } });
  assert.equal(changed.custom.color, '#0044ff');
  assert.equal(compose(changed).describe(positions.find(n => n.id === 's1-f1')).opacity, 1);
  const full = update(changed, { type: 'fullscreen', value: true });
  const normal = update(full, { type: 'fullscreen', value: false });
  assert.deepEqual(update(normal, { type: 'appearance', value: defaults }), state);
});

test('AT-40: every matching pitch across all strings, with manual exclusion priority', () => {
  for (let pc = 0; pc < 12; pc++) {
    const state = update(initialState(), { type: 'highlight', value: pc });
    const view = compose(state);
    for (const n of positions) {
      assert.equal(view.describe(n).highlighted, n.pitchClass === pc);
      if (n.pitchClass === pc) assert.equal(view.describe(n).opacity, 1);
    }
    const note = positions.find(n => n.pitchClass === pc);
    const hidden = compose(update(state, { type: 'toggle', value: note.id }));
    assert.equal(hidden.describe(note).opacity, 0);
  }
});

test('zoom expands fretted widths without altering IDs or relative distances', () => {
  for (const spacing of ['uniform', 'realistic']) {
    const instrument = { ...initialState().instrument, spacing };
    const original = layout(instrument, 1024).columns;
    for (const zoom of [125, 150, 175, 200]) {
      const enlarged = layout({ ...instrument, zoom }, 1024).columns;
      for (const { fret, width } of enlarged) {
        assert.ok(Math.abs(width / original[fret].width - (fret ? zoom / 100 : 1)) < 1e-8);
      }
    }
  }
});
