import { byId, positions, tuning } from '../core/fretboard.js';
import { layout, rowHeight } from './geometry.js';
import { labelsFor } from '../core/scales.js';
import { drawBoundaries } from './pattern-boundaries.js';
import { ink } from '../state/preferences.js';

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

function drawNeck(group, columns, width, prefs) {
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
        element(group, 'circle', { cx: center, cy: line * rowHeight, r: prefs.dotSize,
          fill: 'var(--inlay)', opacity: .8, stroke: '#fff' });
      }
      element(group, 'rect', { x: center - 16, y: height + 12, width: 32, height: 28,
        rx: 7, fill: '#282e34', stroke: '#48515a' });
    }
    element(group, 'text', { x: center, y: height + 26, class: marked ? 'number' : '' }, fret);
    if (fret) {
      element(group, 'rect', { x: x + size - prefs.fretWidth, width: prefs.fretWidth, height, fill: 'url(#steel)' });
    } else if (columns.length > 1) {
      element(group, 'rect', { x: size - 6, width: 6, height, fill: '#f3e6c9' });
    }
  }
  for (const string of strings) {
    const y = row(string);
    const thickness = (1 + string * .45) * prefs.stringWidth / 100;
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

export function renderBoard(svg, instrument, activeId, prefs) {
  // Scale the entire SVG below 100% and grow cell spacing with larger markers.
  // Hit areas, contours and rings share the same coordinate system.
  const growth = Math.max(1, prefs.radius / 18);
  const scale = growth * Math.min(1, instrument.zoom / 100);
  const { columns, width } = layout({ ...instrument, zoom: Math.max(100, instrument.zoom) },
    svg.parentElement.clientWidth / growth);
  svg.setAttribute('viewBox', `0 0 ${width} ${height + 50}`);
  svg.setAttribute('width', width * scale);
  svg.setAttribute('height', (height + 50) * scale);
  const drawing = svg.querySelector('#drawing');
  const targets = svg.querySelector('#targets');
  drawing.replaceChildren();
  targets.replaceChildren();
  const fills = drawNeck(drawing, columns, width, prefs);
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
    drawBoundaries(view.shapes, state.patterns, cells, fills, outlines, element, prefs);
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
      const { tone, opacity, highlighted, added, excluded, triad, chord, scaleNote } = view.describe(note);
      if (openLabel) openLabel.setAttribute('visibility', opacity || excluded ? 'hidden' : 'visible');
      target.setAttribute('aria-disabled', !state.layers.custom);
      target.setAttribute('aria-pressed', added || excluded);
      const status = [highlighted && 'highlighted', scaleNote && 'scale note', triad && 'triad', chord && 'chord', added && 'added', excluded && 'excluded'];
      target.setAttribute('aria-label', [`String ${note.string}, fret ${note.fret}, ${tone.name}${tone.octave}, interval ${tone.degree}`, ...status].filter(Boolean).join(', '));
      if (!opacity) continue;
      const marker = element(markers, 'g', { opacity: opacity * prefs.opacity / 100 });
      if (highlighted) element(marker, 'path', { d: `M${x - 7} ${y + 26} l7 -6 7 6 Z`, fill: '#fff', stroke: '#111' });
      const custom = added && state.custom.colorMode === 'Custom';
      const fill = custom ? state.custom.color : prefs['interval-' + tone.offset];
      const radius = Math.min(prefs.radius, triad || chord ? 15 : 18);
      const shape = r => prefs.shape === 'Circle' ? { cx: x, cy: y, r }
        : { x: x - r, y: y - r, width: 2 * r, height: 2 * r, rx: prefs.shape === 'Square' ? 0 : 7 };
      const tag = prefs.shape === 'Circle' ? 'circle' : 'rect';
      element(marker, tag, { ...shape(radius), fill, stroke: prefs.border, 'stroke-width': prefs.borderWidth });
      if (triad) element(marker, tag, { ...shape(chord ? 15 : 17), fill: 'none', stroke: 'var(--triad)', 'stroke-width': chord ? 2 : 3 });
      if (chord) {
        const ring = { ...shape(18), fill: 'none' };
        element(marker, tag, { ...ring, stroke: '#160c02', 'stroke-width': 3.5 });
        element(marker, tag, { ...ring, stroke: 'var(--chord)', 'stroke-width': 2.5, 'stroke-dasharray': '5 3' });
      }
      if (added) element(marker, 'path', { d: `M${x} ${y - 26} l5 5 -5 5 -5 -5 Z`, fill: prefs.indicator, stroke: '#111' });
      const lines = labelsFor(tone, state.display.labels);
      lines.forEach((label, index) => {
        const compact = lines.length > 1 || label.length > 2;
        const size = Math.min(prefs.labelSize, compact ? Math.floor(radius * .84) : radius + 1);
        const text = element(marker, 'text', { x, y: y + (lines.length === 2 ? (index - .5) * size : 0),
          class: 'label' }, label);
        text.style.fontSize = size + 'px';
        text.style.fill = prefs.contrast === 'Automatic' ? ink(fill) : prefs['note-text'];
      });
    }
  };
}
