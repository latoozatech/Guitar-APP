import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, update } from '../js/state/app-state.js';
import { library } from '../js/core/chords.js';
import { bindWakeLock } from '../js/ui/wake-lock.js';

const act = (state, type, value) => update(state, { type, value });
const chord = (state, field, choice) => act(state, 'chord', { field, choice });
const triad = (state, field, choice) => act(state, 'triad', { field, choice });
const minor = [...library.values()].filter(v => v.pc === 9 && v.quality === 'Minor');

test('start at fret 15 with only pattern 1 and remember subsequent choices', () => {
  let state = act(initialState(), 'showPatterns', true);
  assert.equal(state.instrument.last, 15);
  assert.deepEqual(state.patterns.selected, ['1']);
  state = act(state, 'pattern', '3');
  state = act(act(state, 'showPatterns', false), 'showPatterns', true);
  assert.deepEqual(state.patterns.selected, ['1', '3']);
  assert.equal(act(act(state, 'last', 24), 'resetView').instrument.last, 15);
});

test('current-key voicings move with harmony and custom voicings stay fixed', () => {
  let state = chord(initialState(), 'voicing', minor[0].id);
  state = chord(state, 'source', 'Custom');
  state = chord(state, 'voicing', minor[1].id);
  state = act(state, 'root', 'B');
  assert.ok(state.chords.selected.has('11/Minor/-1/2/4/4/3/2'));
  assert.ok(state.chords.selected.has(minor[1].id));
  state = act(state, 'tonality', 'Major');
  assert.ok([...state.chords.selected.keys()].some(id => id.startsWith('11/Major/')));
  assert.ok(state.chords.selected.has(minor[1].id));
});

test('a smaller voicing library temporarily hides extra shapes and clear removes them', () => {
  let state = initialState();
  for (const v of minor) state = chord(state, 'voicing', v.id);
  const moved = act(state, 'root', 'C');
  assert.ok(moved.chords.parked.length);
  assert.deepEqual(act(moved, 'root', 'A').chords.selected, state.chords.selected);
  assert.equal(act(chord(moved, 'clear'), 'root', 'A').chords.selected.size, 0);
});

test('triads remember the custom root while following the main key', () => {
  let state = triad(initialState(), 'linked', false);
  state = triad(state, 'root', 'C');
  state = act(triad(state, 'linked', true), 'root', 'B');
  assert.equal(state.triads.root, 'B');
  assert.equal(triad(state, 'linked', false).triads.root, 'C');
});

test('reset view hides edits without discarding them or appearance', () => {
  let state = act(initialState(), 'appearance', { radius: 26 });
  state = act(state, 'toggle', 's2-f6');
  for (const zoom of [75,85,90]) {
    state = act(state, 'zoom', zoom);
    assert.equal(state.instrument.zoom, zoom);
  }
  state = act(state, 'resetView');
  assert.deepEqual(state.instrument, initialState().instrument);
  assert.equal(state.preferences.radius, 26);
  assert.ok(state.custom.additions.has('s2-f6'));
  assert.equal(state.layers.custom, false);
});

test('screen lock is released when hidden and renewed on return', async () => {
  const page = { visibilityState: 'visible', addEventListener(name, callback) { this.change = callback; } };
  const input = { checked: true }, status = {};
  let count = 0;
  bindWakeLock(input, status, page, { async request(type) {
    assert.equal(type, 'screen');
    count++;
    return { addEventListener() {}, async release() { count--; } };
  } });
  await input.onchange();
  assert.equal(count, 1);
  page.visibilityState = 'hidden';
  await page.change();
  assert.equal(count, 0);
  page.visibilityState = 'visible';
  await page.change();
  assert.equal(count, 1);
  input.checked = false;
  await input.onchange();
  assert.equal(count, 0);
});

test('unsupported or denied screen locks never appear active', async () => {
  const input = { checked: true }, status = {};
  bindWakeLock(input, status, { visibilityState: 'visible', addEventListener() {} },
    { async request() { throw Error('Denied'); } });
  await input.onchange();
  assert.equal(input.checked, false);
  bindWakeLock(input, status, {}, null);
  assert.equal(input.disabled, true);
});
