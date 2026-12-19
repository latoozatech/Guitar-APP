import test from 'node:test';
import assert from 'node:assert/strict';
import { positions } from '../js/core/fretboard.js';
import { deriveScale, roots } from '../js/core/scales.js';
import { catalog, instances, patternView, noteOpacity } from '../js/core/patterns.js';
import { initialState, update } from '../js/state/app-state.js';
import { layout, rowHeight } from '../js/rendering/geometry.js';
import { drawBoundaries } from '../js/rendering/pattern-boundaries.js';

function apply(state, ...actions) {
  return actions.reduce((current, [type, value]) => update(current, { type, value }), state);
}
const select = (...ids) => apply(initialState(), ['showScale', true], ['showPatterns', true],
  ['pattern', 'None'], ...ids.map(id => ['pattern', id]));

test('AT-04: all supported shapes cover exactly the scale and transpose through every root', () => {
  assert.equal(catalog.size, 10);
  for (const [key, library] of catalog) {
    const [scale, system] = key.split('/');
    assert.equal(library.length, system === '3NPS' ? 7 : 5);
    for (const root of roots.keys()) {
      const music = { scale, root };
      const theory = deriveScale(music);
      const shapes = instances(music, system);
      assert.equal(new Set(shapes.map(s => s.instance)).size, shapes.length);
      const union = new Set();
      for (const pattern of library) {
        const copies = shapes.filter(s => s.id === pattern.id);
        assert.ok(copies.length >= 2);
        for (let i = 0; i < 6; i++) {
          const expected = positions.filter(n => n.string === i + 1 &&
            pattern.rows[i].some(f => (n.fret - f - roots.get(root) + 9) % 12 === 0));
          const actual = copies.flatMap(copy => copy.rows[i]);
          assert.deepEqual(actual, expected);
          for (const note of actual) union.add(note.id);
        }
      }
      assert.deepEqual(union, new Set(positions.filter(n => theory.describe(n).member).map(n => n.id)));
    }
  }
});

test('Traditional box 1 matches reference, CAGED roots anchor correctly and 3NPS ascends', () => {
  assert.deepEqual(catalog.get('Minor pentatonic/Traditional')[0].rows,
    [[5, 8], [5, 8], [5, 7], [5, 7], [5, 7], [5, 8]]);
  for (const [key, library] of catalog) {
    if (key.endsWith('/CAGED')) {
      const anchors = { C: [5, 12], A: [5, 12], G: [6, 17], E: [6, 5], D: [4, 7] };
      for (const { id, rows } of library) {
        const [string, fret] = anchors[id];
        assert.ok(rows[string - 1].includes(fret), key + id);
      }
    }
    if (key.endsWith('/3NPS')) {
      const tones = deriveScale({ scale: library[0].scale, root: 'A' }).members;
      for (const [start, { rows }] of library.entries()) {
        const sequence = [...rows].reverse().flatMap((row, i) => {
          assert.equal(row.length, 3);
          return row.map(f => [40, 45, 50, 55, 59, 64][i] + f);
        });
        sequence.forEach((pitch, i) => {
          assert.equal(pitch % 12, tones[(i + start) % 7].pc);
          if (i) assert.ok(pitch > sequence[i - 1] && pitch <= sequence[i - 1] + 2);
        });
      }
    }
  }
});

test('AT-05–09: adjacent and nonadjacent unions, shared positions, fade and hide', () => {
  for (const [a, b] of [['1', '2'], ['3', '5']]) {
    const left = patternView(select(a)).active;
    const right = patternView(select(b)).active;
    const both = patternView(select(a, b)).active;
    assert.deepEqual(both, new Set([...left, ...right]));
    if (a === '1') assert.ok(left.has('s1-f8') && right.has('s1-f8'));
  }
  const state = select('1');
  const { active } = patternView(state);
  assert.equal(noteOpacity(state, active, 's1-f8', true), 1);
  assert.equal(noteOpacity(state, active, 's1-f10', true), .15);
  const hidden = apply(state, ['notes', 'Hide']);
  assert.equal(noteOpacity(hidden, active, 's1-f10', true), 0);
  assert.equal(noteOpacity(apply(hidden, ['toggle', 's1-f10']), active, 's1-f10', true), 1);
});

test('AT-31: session memory, disabled systems, fallback, key changes and restoration', () => {
  const a = select('3', '5');
  const b = apply(a, ['system', 'CAGED'], ['pattern', 'None'], ['pattern', 'D']);
  const c = apply(b, ['system', 'Traditional'], ['root', 'F♯'], ['system', '3NPS']);
  assert.deepEqual(c.patterns.selected, ['3', '5']);
  const d = apply(c, ['scale', 'Major']);
  assert.equal(d.patterns.system, 'CAGED');
  const e = apply(d, ['system', '3NPS'], ['pattern', 'None'], ['scale', 'Minor pentatonic']);
  assert.equal(e.patterns.system, 'Traditional');
  assert.deepEqual(e.patterns.selected, ['3', '5']);
  assert.deepEqual(apply(e, ['system', 'CAGED']).patterns.selected, ['D']);
  const restored = apply(e, ['scale', 'Major']);
  assert.equal(restored.patterns.system, '3NPS');
  assert.deepEqual(restored.patterns.selected, []);
  assert.equal(apply(restored, ['pattern', 'All']).patterns.selected.length, 7);
});

test('AT-39: scale-only, patterns-only, both, neither and None', () => {
  for (const [scale, patterns, selected, other] of [
    [true, false, 1, 1], [false, true, 1, 0], [true, true, 1, .15], [false, false, 0, 0]
  ]) {
    const state = apply(select('1'), ['showScale', scale], ['showPatterns', patterns]);
    const view = patternView(state);
    assert.equal(noteOpacity(state, view.active, 's1-f5', true), selected);
    assert.equal(noteOpacity(state, view.active, 's1-f10', true), other);
    assert.equal(Boolean(view.shapes.length), patterns);
  }
  assert.equal(noteOpacity(select(), new Set(), 's1-f5', true), .15);
});

test('AT-10/32: contours clip to visible rows and policies operate independently', () => {
  const state = select('1');
  const { shapes } = patternView(state);
  for (const spacing of ['uniform', 'realistic']) {
    const { columns } = layout({ first: 5, last: 10, spacing }, 600);
    const cells = new Map(positions.filter(n => columns[n.fret - 5]).map(n =>
      [n.id, { x: columns[n.fret - 5].center, y: (n.string - .5) * rowHeight }]));
    for (const style of ['Fill', 'Outline', 'Both', 'Off']) {
      for (const boundaries of ['Show', 'Fade', 'Hide']) {
        const group = () => ({ paths: [], replaceChildren() { this.paths = []; } });
        const fill = group(), outline = group();
        drawBoundaries(shapes, { ...state.patterns, style, boundaries }, cells, fill, outline,
          (parent, tag, attrs) => parent.paths.push(attrs));
        assert.equal(Boolean(fill.paths.length), ['Fill', 'Both'].includes(style));
        assert.equal(Boolean(outline.paths.length), ['Outline', 'Both'].includes(style));
        for (const path of [...fill.paths, ...outline.paths]) {
          assert.doesNotMatch(path.d, /NaN|Infinity/);
          assert.match(path.d, /^M.*Q.*Z$/);
        }
        if (outline.paths.length) {
          assert.equal(outline.paths.some(p => p.opacity === .1), boundaries === 'Fade');
          assert.equal(outline.paths.length === 1, boundaries === 'Hide');
        }
      }
    }
  }
});
