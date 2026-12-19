import { byId, positions, tuning } from '../core/fretboard.js';
import { layout, rowHeight } from './geometry.js';
import { labelsFor } from '../core/scales.js';
import { patternView, noteOpacity } from '../core/patterns.js';
import { drawBoundaries } from './pattern-boundaries.js';

const inlays = new Set([3, 5, 7, 9, 12, 15, 17, 19, 21, 24]);
const strings = Object.keys(tuning).map(Number);
const height = strings.length * rowHeight;
const row = string => (string - 0.5) * rowHeight;

function element(parent, tag, attributes, text) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}

function drawNeck(group, columns, width) {
  const start = columns[0].fret ? 0 : columns[0].width;
  for (const fill of ['url(#wood)', 'url(#grain)']) {
    element(group, 'rect', { x: start, width: width - start, height, fill });
  }
  const fills = element(group, 'g', {});
  for (const { fret, center, x, width: size } of columns) {
    const marked = inlays.has(fret);
    if (marked) {
      const dots = fret % 12 === 0 ? [2, 4] : [3];
      for (const line of dots) {
        element(group, 'circle', { cx: center, cy: line * rowHeight, r: 9,
          fill: 'var(--inlay)', opacity: .8, stroke: '#fff' });
      }
      element(group, 'rect', { x: center - 16, y: height + 12, width: 32, height: 28,
        rx: 7, fill: '#282e34', stroke: '#48515a' });
    }
    element(group, 'text', { x: center, y: height + 26, class: marked ? 'number' : '' }, fret);
    if (fret) {
      element(group, 'rect', { x: x + size - 4, width: 4, height, fill: 'url(#steel)' });
    } else if (columns.length > 1) {
      element(group, 'rect', { x: size - 6, width: 6, height, fill: '#f3e6c9' });
    }
  }
  for (const string of strings) {
    const y = row(string);
    const thickness = 1 + string * .45;
    const line = { x1: start, x2: width, y1: y, y2: y };
    element(group, 'line', { ...line, stroke: '#120b08', 'stroke-width': thickness + 2, transform: 'translate(0 2)' });
    element(group, 'line', { ...line, stroke: 'var(--string)', 'stroke-width': thickness });
    element(group, 'line', { ...line, stroke: '#fff', opacity: .6, 'stroke-width': .7 });
    if (start) {
      element(group, 'rect', { x: 4, y: y - 15, width: start - 14, height: 30,
        rx: 15, fill: '#20252a', stroke: '#677480' });
      element(group, 'text', { x: start / 2 - 3, y, 'data-open': string }, byId.get(`s${string}-f0`).name);
    }
  }
  return fills;
}

export function renderBoard(svg, instrument, activeId) {
  const { columns, width } = layout(instrument, svg.parentElement.clientWidth);
  svg.setAttribute('width', width);
  svg.setAttribute('height', height + 50);
  const drawing = svg.querySelector('#drawing');
  const targets = svg.querySelector('#targets');
  drawing.replaceChildren();
  targets.replaceChildren();
  const fills = drawNeck(drawing, columns, width);
  const outlines = element(drawing, 'g', {});
  const markers = element(drawing, 'g', {});
  const cells = new Map();
  for (const note of positions) {
    const column = columns[note.fret - instrument.first];
    if (!column) continue;
    const y = row(note.string);
    const x = column.center - (note.fret ? 1 : 3);
    const target = element(targets, 'rect', {
      x: column.x, y: y - rowHeight / 2, width: column.width, height: rowHeight,
      role: 'button', class: 'hit', 'data-id': note.id, tabindex: note.id === activeId ? 0 : -1,
      'aria-label': `String ${note.string}, fret ${note.fret}, ${note.name}${note.octave}`
    });
    const openLabel = note.fret === 0 ? drawing.querySelector(`[data-open="${note.string}"]`) : null;
    cells.set(note.id, { x, y, target, openLabel });
  }

  return function showNotes(state, scale) {
    const { shapes, active } = patternView(state);
    drawBoundaries(shapes, state.patterns, cells, fills, outlines, element);
    markers.replaceChildren();
    for (const [id, { x, y, target, openLabel }] of cells) {
      const note = byId.get(id);
      const tone = scale.describe(note);
      const selected = state.custom.additions.has(id);
      const opacity = noteOpacity(state, active, id, tone.member);
      if (openLabel) openLabel.setAttribute('visibility', opacity ? 'hidden' : 'visible');
      const automatic = (state.layers.scale || active.has(id)) && tone.member;
      target.setAttribute('aria-pressed', selected);
      target.setAttribute('aria-label', `String ${note.string}, fret ${note.fret}, ${tone.name}${tone.octave}, interval ${tone.degree}${automatic ? ', scale note' : ''}`);
      if (!opacity) continue;
      const marker = element(markers, 'g', { opacity });
      element(marker, 'circle', { cx: x, cy: y, r: 17, fill: `var(--interval-${tone.offset})`,
        stroke: selected ? '#fff' : '#160c02', 'stroke-width': selected ? 3 : 2 });
      const lines = labelsFor(tone, state.display.labels);
      lines.forEach((label, index) => {
        const compact = lines.length > 1 || label.length > 2;
        element(marker, 'text', { x, y: y + (lines.length === 2 ? index * 13 - 6.5 : 0),
          class: compact ? 'label compact' : 'label' }, label);
      });
    }
  };
}
