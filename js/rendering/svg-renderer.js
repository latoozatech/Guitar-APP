import { byId, positions, tuning } from '../core/fretboard.js';
import { layout, rowHeight } from './geometry.js';
import { labelsFor } from '../core/scales.js';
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
  const connections = element(drawing, 'g', {});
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

  return function showNotes(state, view) {
    drawBoundaries(view.shapes, state.patterns, cells, fills, outlines, element);
    connections.replaceChildren();
    if (state.triads.display === 'Connected Shapes') {
      for (const { notes } of view.triads) {
        for (let i = 1; i < notes.length; i++) {
          const ids = [notes[i - 1].id, notes[i].id];
          if (ids.some(id => !cells.has(id) || view.excluded(id))) continue;
          const [a, b] = ids.map(id => cells.get(id));
          element(connections, 'line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y,
            stroke: 'var(--triad)', 'stroke-width': 3 });
        }
      }
    }
    markers.replaceChildren();
    for (const [id, { x, y, target, openLabel }] of cells) {
      const note = byId.get(id);
      const { tone, opacity, added, excluded, triad, chord, scaleNote } = view.describe(note);
      if (openLabel) openLabel.setAttribute('visibility', opacity || excluded ? 'hidden' : 'visible');
      target.setAttribute('aria-disabled', !state.layers.custom);
      target.setAttribute('aria-pressed', added || excluded);
      const status = [scaleNote && 'scale note', triad && 'triad', chord && 'chord', added && 'added', excluded && 'excluded'];
      target.setAttribute('aria-label', [`String ${note.string}, fret ${note.fret}, ${tone.name}${tone.octave}, interval ${tone.degree}`, ...status].filter(Boolean).join(', '));
      if (!opacity) continue;
      const marker = element(markers, 'g', { opacity });
      const custom = added && state.custom.colorMode === 'Custom';
      const fill = custom ? state.custom.color : `var(--interval-${tone.offset})`;
      element(marker, 'circle', { cx: x, cy: y, r: triad || chord ? 15 : 17, fill, stroke: '#160c02', 'stroke-width': 2 });
      if (triad) element(marker, 'circle', { cx: x, cy: y, r: chord ? 15 : 17, fill: 'none', stroke: 'var(--triad)', 'stroke-width': chord ? 2 : 3 });
      if (chord) {
        const ring = { cx: x, cy: y, r: 18, fill: 'none' };
        element(marker, 'circle', { ...ring, stroke: '#160c02', 'stroke-width': 3.5 });
        element(marker, 'circle', { ...ring, stroke: 'var(--chord)', 'stroke-width': 2.5, 'stroke-dasharray': '5 3' });
      }
      if (added) element(marker, 'path', { d: `M${x} ${y - 26} l5 5 -5 5 -5 -5 Z`, fill: 'white', stroke: '#111' });
      const lines = labelsFor(tone, state.display.labels);
      lines.forEach((label, index) => {
        const compact = lines.length > 1 || label.length > 2;
        element(marker, 'text', { x, y: y + (lines.length === 2 ? index * 13 - 6.5 : 0),
          class: 'label' + (compact ? ' compact' : '') + (custom && darkColor(fill) ? ' custom-dark' : '') }, label);
      });
    }
  };
}

function darkColor(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const channel = parseInt(pair, 16) / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b < .18;
}
