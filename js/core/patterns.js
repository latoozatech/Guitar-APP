import { tuning, fretCount, position } from './fretboard.js';
import { scales, roots } from './scales.js';

export const systems = ['Traditional', 'CAGED', '3NPS'];
const labels = {
  Traditional: ['1', '2', '3', '4', '5'],
  CAGED: ['C', 'A', 'G', 'E', 'D'],
  '3NPS': ['1', '2', '3', '4', '5', '6', '7']
};

export function compatible(scale, system) {
  const size = scales.get(scale)?.offsets.length;
  return Boolean(size && systems.includes(system) &&
    (system === 'CAGED' || (system === '3NPS' ? size === 7 : size !== 7)));
}

// Reference A2. Rows run from high E to low E. Each box starts at
// the previous box's second pentatonic tone on that particular string.
const reference = 9;
const strings = Object.keys(tuning).map(Number);
function boxes(scale) {
  const { family, offsets } = scales.get(scale);
  const skeleton = scales.get(family + ' pentatonic').offsets;
  const starts = family === 'Major' ? [5, 5, 4, 4, 4, 5] : [5, 5, 5, 5, 5, 5];
  return Array.from({ length: 5 }, () => {
    const rows = strings.map((string, index) => {
      const first = starts[index];
      let last = first + 1;
      while (!skeleton.includes((tuning[string] + last - reference) % 12)) last++;
      starts[index] = last;
      return [first, last];
    });
    // Include passing tones and reachable extra degrees inside this shape's span.
    const low = Math.min(...rows.flat());
    const high = Math.max(...rows.flat());
    return rows.map(([first, last], i) => {
      const frets = [];
      for (let fret = Math.max(low, first - 1); fret <= Math.min(high, last + 1); fret++) {
        const degree = (tuning[i + 1] + fret - reference) % 12;
        if (offsets.includes(degree) && (!skeleton.includes(degree) || fret === first || fret === last)) {
          frets.push(fret);
        }
      }
      return frets;
    });
  });
}

function threePerString(scale, start) {
  const { offsets } = scales.get(scale);
  const tonic = tuning[6] + 5;
  return strings.map(string => [0, 1, 2].map(step => {
    const degree = start + (6 - string) * 3 + step;
    return tonic + offsets[degree % 7] + 12 * Math.floor(degree / 7) - tuning[string];
  }));
}

function library(scale, system) {
  const shapes = system === '3NPS' ? null : boxes(scale);
  return labels[system].map((id, index) => ({
    id, scale, system, reference,
    rows: shapes ? shapes[system === 'CAGED' ? 'EDCAG'.indexOf(id) : index] : threePerString(scale, index)
  }));
}

export const catalog = new Map();
for (const scale of scales.keys()) {
  for (const system of systems) {
    if (compatible(scale, system)) catalog.set(scale + '/' + system, library(scale, system));
  }
}

export function instances({ root, scale }, system) {
  const result = [];
  for (const pattern of catalog.get(scale + '/' + system) ?? []) {
    const shift = roots.get(root) - pattern.reference;
    const frets = pattern.rows.flat();
    const first = Math.ceil((-Math.max(...frets) - shift) / 12);
    const last = Math.floor((fretCount - Math.min(...frets) - shift) / 12);
    for (let octave = first; octave <= last; octave++) {
      const rows = pattern.rows.map((row, i) => row.map(f => f + shift + octave * 12)
        .filter(f => f >= 0 && f <= fretCount).map(f => position(i + 1, f)));
      result.push({ id: pattern.id, instance: pattern.id + ':' + octave, rows });
    }
  }
  return result;
}

export function patternView({ music, patterns, layers }) {
  const active = new Set();
  const shapes = layers.patterns ? instances(music, patterns.system) : [];
  for (const shape of shapes) {
    shape.selected = patterns.selected.includes(shape.id);
    if (shape.selected) for (const note of shape.rows.flat()) active.add(note.id);
  }
  return { shapes, active };
}

export function noteOpacity(state, active, id, member) {
  if (state.layers.custom && state.custom.additions.has(id)) return 1;
  if (!member) return 0;
  if (!state.layers.patterns) return state.layers.scale ? 1 : 0;
  if (active.has(id)) return 1;
  return state.layers.scale && state.patterns.notes === 'Fade' ? state.preferences.fade / 100 : 0;
}
