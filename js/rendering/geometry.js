// Keep the narrowest cell large enough for a two-character marker.
export const minimumWidth = 38;
export const openWidth = 54;
export const rowHeight = 54;

export function layout({ first, last, spacing, zoom = 100 }, viewport) {
  const wire = spacing === 'uniform' ? fret => fret : fret => 1 - 2 ** (-fret / 12);
  const columns = [];
  const start = Math.max(1, first);
  const offset = first === 0 ? openWidth : 0;
  if (offset) columns.push({ fret: 0, x: 0, width: offset, center: offset / 2 });
  if (!last) return { columns, width: offset };

  // Normalize the visible segment without changing the physical fret indices.
  const origin = wire(start - 1);
  const scale = Math.max((viewport - offset) / (wire(last) - origin),
    minimumWidth / (wire(last) - wire(last - 1))) * zoom / 100;
  const edge = fret => offset + scale * (wire(fret) - origin);
  for (let fret = start; fret <= last; fret++) {
    const x = edge(fret - 1);
    const width = edge(fret) - x;
    columns.push({ fret, x, width, center: x + width / 2 });
  }
  return { columns, width: edge(last) };
}
