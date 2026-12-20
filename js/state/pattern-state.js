import { catalog, compatible, systems } from '../core/patterns.js';

export const policies = {
  notes: ['Fade', 'Hide'], boundaries: ['Show', 'Fade', 'Hide'], style: ['Fill', 'Outline', 'Both', 'Off']
};

export function switchSystem(previous, scale, requested) {
  const system = requested ?? previous.last[scale] ??
    (compatible(scale, previous.system) ? previous.system : systems.find(name => compatible(scale, name)));
  const key = scale + '/' + system;
  const ids = catalog.get(key).map(pattern => pattern.id);
  return { ...previous, system, ids, selected: previous.memory[key] ?? ids.slice(0, 1),
    last: { ...previous.last, [scale]: system } };
}

export function initialPatterns(scale) {
  return switchSystem({ memory: {}, last: {}, notes: 'Fade', boundaries: 'Hide', style: 'Both' }, scale);
}

export function changePatterns(patterns, scale, type, value) {
  if (type === 'system') return compatible(scale, value) ? switchSystem(patterns, scale, value) : patterns;
  if (Object.hasOwn(policies, type) && policies[type].includes(value)) return { ...patterns, [type]: value };
  if (type !== 'pattern') return patterns;
  const { ids, system } = patterns;
  let selected = patterns.selected;
  if (value === 'All') selected = ids;
  else if (value === 'None') selected = [];
  else if (ids.includes(value)) {
    selected = selected.includes(value) ? selected.filter(id => id !== value) : [...selected, value];
  } else return patterns;
  return { ...patterns, selected, memory: { ...patterns.memory, [scale + '/' + system]: selected } };
}
