import { roots } from '../core/scales.js';
import { choices, chordName, currentChord, diagram, filters, formulas, library, regions, suggestions } from '../core/chords.js';

const get = id => document.getElementById(id);
const fretLabel = record => record.frets.map(f => f < 0 ? '×' : f).join(' ');

function drawDiagram(record, fingers) {
  const { start, strings } = diagram(record);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 146 138');
  svg.setAttribute('aria-hidden', 'true');
  function add(tag, attrs, text) {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text != null) node.textContent = text;
    svg.append(node);
  }
  const x = string => 31 + (6 - string) * 20;
  const y = fret => 35 + (fret - start) * 22;
  for (let i = 0; i <= 5; i++) {
    add('path', { d: `M${x(i + 1)} 24v110 M31 ${24 + i * 22}h100`, stroke: '#88949f' });
  }
  if (start === 1) add('path', { d: 'M31 24h100', stroke: 'white', 'stroke-width': 4 });
  else add('text', { x: 13, y: 35 }, start);
  for (const finger of [1, 2, 3, 4]) {
    const barre = strings.filter(s => s.finger === finger);
    if (barre.length > 1) {
      add('path', { d: `M${x(barre[0].string)} ${y(barre[0].fret)}H${x(barre.at(-1).string)}`,
        stroke: 'var(--chord)', 'stroke-width': 12 });
    }
  }
  for (const { string, fret, finger } of strings) {
    const cx = x(string);
    if (fret <= 0) add('text', { x: cx, y: 11 }, fret < 0 ? '×' : '○');
    else {
      add('circle', { cx, cy: y(fret), r: 9, fill: 'var(--chord)' });
      if (fingers) add('text', { x: cx, y: y(fret), class: 'finger' }, finger);
    }
  }
  return svg;
}

export function bindChords(dispatch) {
  const act = (field, choice) => dispatch('chord', { field, choice });
  const selects = { source: 'source', chordRoot: 'root', chordQuality: 'quality', shapeFilter: 'filter', region: 'region' };
  for (const [id, values] of Object.entries({ chordRoot: roots.keys(), chordQuality: formulas.keys(), shapeFilter: filters, region: regions })) {
    for (const value of values) get(id).add(new Option(id === 'shapeFilter' && value.length === 1 ? value + ' shape' : value, value));
  }
  for (const [id, field] of Object.entries(selects)) get(id).onchange = e => act(field, e.target.value);
  get('fingers').onchange = e => act('fingers', e.target.checked);
  get('clearChords').onclick = () => act('clear');
  for (let i = 0; i < 7; i++) {
    const button = document.createElement('button');
    button.onclick = () => act('degree', i);
    get('suggestions').append(button);
  }

  let lastList = '';
  return state => {
    const { chords, layers } = state;
    const name = chordName(currentChord(state));
    get('reference').querySelector('[value="Chord"]').textContent = 'Chord root · ' + name;
    if (state.display.panel !== 'chords') return;
    for (const [id, field] of Object.entries(selects)) get(id).value = chords[field];
    get('suggestions').hidden = chords.source !== 'Key';
    get('customChord').hidden = chords.source !== 'Custom';
    suggestions(state.music).forEach((chord, i) => {
      const button = get('suggestions').children[i];
      button.textContent = chord.roman + ' ' + chordName(chord);
      button.setAttribute('aria-pressed', i === chords.degree);
    });
    get('fingers').checked = chords.fingers;
    get('clearChords').disabled = !chords.selected.size && !chords.parked.length;
    const records = choices(state);
    get('chordName').textContent = name + ' · ' + records.length + (records.length === 1 ? ' voicing' : ' voicings');
    get('overlayStatus').textContent = chords.selected.size
      ? chords.selected.size + (layers.chords ? ' selected' : ' selected · Overlay hidden')
      : 'Choose a diagram';
    if (chords.parked.length) get('overlayStatus').textContent +=
      ' · ' + chords.parked.length + ' temporarily unavailable in this key';
    const list = get('voicings');
    const signature = JSON.stringify([name, chords.fingers, records.map(v => v.id)]);
    if (signature !== lastList) {
      lastList = signature;
      list.replaceChildren(...records.map(record => {
        const button = document.createElement('button');
        const label = record.family ? record.family + ' shape' : record.tags[0] ?? 'Shape';
        const frets = fretLabel(record);
        button.setAttribute('aria-label', `${name}, ${label}, strings 6 to 1: ${frets}` +
          (chords.fingers ? ', fingers ' + record.fingers.map(n => n > 0 ? n : '–').join(' ') : ''));
        button.append(label, drawDiagram(record, chords.fingers), frets);
        button.onclick = () => act('voicing', record.id);
        return button;
      }));
      if (!records.length) list.textContent = 'No matching voicings. Try All for shape or region.';
      list.scrollLeft = 0;
    }
    records.forEach((record, i) => list.children[i].setAttribute('aria-pressed', chords.selected.has(record.id)));
    const selected = get('selectedChords');
    selected.replaceChildren();
    if (chords.selected.size) {
      selected.append('Selected');
      for (const [id, { title }] of chords.selected) {
        const button = document.createElement('button');
        const label = title + ' · ' + fretLabel(library.get(id));
        button.textContent = label + '  ×';
        button.setAttribute('aria-label', 'Remove ' + label);
        button.onclick = () => {
          act('voicing', id);
          (selected.querySelector('button') ?? get('chordsTab')).focus();
        };
        selected.append(button);
      }
    }
  };
}
