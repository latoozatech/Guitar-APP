export const storageKey = 'guitar-app.appearance';
const intervals = ['#ff625d','#ff9584','#ffad56','#58baff','#5bdac8','#c493ff',
  '#f080bb','#61d877','#bbd572','#8ea7ff','#ffd039','#f5eb94'];
const patterns = ['#469cff','#ba79ff','#62d873','#ffa23d','#ff6069','#4bdfda','#f4dc52'];
export const colors = {
  'wood-edge': '#201510', 'wood-center': '#442b1d', fret: '#efe4d3', string: '#dec9a5',
  inlay: '#d1cfc2', border: '#160c02', 'note-text': '#1c1103',
  triad: '#84ff9d', chord: '#ffbf57', indicator: '#ffffff', customFill: '#ffad56',
  ...Object.fromEntries(intervals.map((color, i) => ['interval-' + i, color])),
  ...Object.fromEntries(patterns.map((color, i) => ['pattern-' + i, color]))
};
export const ranges = {
  fretWidth: [4, 1, 6], stringWidth: [100, 50, 180], dotSize: [9, 0, 12],
  radius: [17, 13, 18], opacity: [100, 25, 100], borderWidth: [2, 0, 4],
  labelSize: [15, 11, 18], fade: [15, 1, 95], boundaryFade: [10, 1, 95], fill: [24, 1, 85]
};
export const modes = { theme: ['Dark','Light'], shape: ['Circle','Square','Rounded square'],
  contrast: ['Automatic','Custom'] };
export const defaults = Object.freeze({ version: 1, ...colors,
  ...Object.fromEntries(Object.entries({ ...ranges, ...modes }).map(([key, [value]]) => [key, value])) });

export function validate(input) {
  const result = { ...defaults };
  if (!input || typeof input !== 'object' || (input.version != null && ![0, 1].includes(input.version))) return result;
  // Legacy unversioned or v0 settings can supply any known fields.
  for (const key of Object.keys(colors)) {
    if (typeof input[key] === 'string' && /^#[\da-f]{6}$/i.test(input[key])) result[key] = input[key];
  }
  for (const [key, [, min, max]] of Object.entries(ranges)) {
    if (Number.isInteger(input[key]) && input[key] >= min && input[key] <= max) result[key] = input[key];
  }
  for (const [key, options] of Object.entries(modes)) if (options.includes(input[key])) result[key] = input[key];
  return result;
}

export function loadPreferences(host = globalThis) {
  try { return validate(JSON.parse(host.localStorage.getItem(storageKey))); }
  catch { return { ...defaults }; }
}

export function savePreferences(settings, host = globalThis) {
  try {
    host.localStorage.setItem(storageKey, JSON.stringify(validate(settings)));
    return true;
  } catch { return false; }
}

export function ink(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const channel = parseInt(pair, 16) / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b < .179 ? '#ffffff' : '#080808';
}
