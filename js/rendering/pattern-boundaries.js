import { rowHeight } from './geometry.js';

function roundedPath(points) {
  const radius = 12;
  const corners = points.map(([x, y], index) => {
    function toward([a, b]) {
      const fraction = Math.min(.5, radius / Math.hypot(a - x, b - y));
      return `${x + fraction * (a - x)} ${y + fraction * (b - y)}`;
    }
    const before = toward(points.at(index - 1));
    const after = toward(points[(index + 1) % points.length]);
    return `${before} Q${x} ${y} ${after}`;
  });
  return 'M' + corners.join(' L') + ' Z';
}

// Each connected run has two edges. Change width between strings, never through a marker.
export function contours(rows, cells, index) {
  const paths = [];
  const padding = 20 + (index % 3) * 2;
  let run = [];
  function close() {
    if (!run.length) return;
    const first = run[0];
    const last = run.at(-1);
    const points = [[first.left, first.y - padding], [first.right, first.y - padding]];
    for (let i = 1; i < run.length; i++) {
      const y = run[i].y - rowHeight / 2;
      if (run[i - 1].right !== run[i].right) points.push([run[i - 1].right, y], [run[i].right, y]);
    }
    points.push([last.right, last.y + padding], [last.left, last.y + padding]);
    for (let i = run.length - 2; i >= 0; i--) {
      const y = run[i].y + rowHeight / 2;
      if (run[i + 1].left !== run[i].left) points.push([run[i + 1].left, y], [run[i].left, y]);
    }
    paths.push(roundedPath(points));
    run = [];
  }
  for (const row of rows) {
    const points = row.map(note => cells.get(note.id)).filter(Boolean);
    if (!points.length) {
      close();
      continue;
    }
    const left = points[0].x - padding;
    const right = points.at(-1).x + padding;
    const previous = run.at(-1);
    if (previous && (previous.right < left || previous.left > right)) close();
    run.push({ y: points[0].y, left, right });
  }
  close();
  return paths;
}

export function drawBoundaries(shapes, patterns, cells, fills, outlines, element, prefs = { boundaryFade: 10, fill: 24 }) {
  fills.replaceChildren();
  outlines.replaceChildren();
  if (patterns.style === 'Off') return;
  for (const shape of shapes) {
    if (!shape.selected && patterns.boundaries === 'Hide') continue;
    const opacity = !shape.selected && patterns.boundaries === 'Fade' ? prefs.boundaryFade / 100 : 1;
    const index = patterns.ids.indexOf(shape.id);
    const color = `var(--pattern-${index})`;
    for (const d of contours(shape.rows, cells, index)) {
      if (patterns.style !== 'Outline') element(fills, 'path', { d, fill: color, opacity: prefs.fill / 100 * opacity });
      if (patterns.style !== 'Fill') element(outlines, 'path', {
        d, fill: 'none', stroke: color, 'stroke-width': 2.5, 'stroke-linejoin': 'round', opacity
      });
    }
  }
}
