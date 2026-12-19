// Strings 6 → 1. Each tuple gives root, frets, open fingering,
// shifted fingering and optional CAGED family. x mutes, 0 is open.
// A missing shifted fingering restricts a shape to its original key.
export const templates = {
  Major: [
    ['C', 'x32010', 'x32010', 'x43121', 'C'],
    ['A', 'x02220', 'x01230', 'x12341', 'A'],
    ['G', '320003', '320004', null, 'G'],
    ['G', 'xx0003', 'xx0003', 'xx1114', 'G'],
    ['E', '022100', '023100', '134211', 'E'],
    ['D', 'xx0232', 'xx0132', 'xx1243', 'D'],
    ['E', 'xxx100', 'xxx100', 'xxx211', 'E']
  ],
  Minor: [
    ['A', 'x02210', 'x02310', 'x13421', 'A'],
    ['E', '022000', '023000', '134111', 'E'],
    ['D', 'xx0231', 'xx0231', 'xx1342', 'D'],
    ['E', 'xxx000', 'xxx000', 'xxx111', 'E']
  ],
  Diminished: [
    ['C♯', 'xxx020', 'xxx010', 'xxx131'],
    ['D', 'xx0131', 'xx0142', 'xx1243']
  ],
  Augmented: [
    ['C', 'xxx110', 'xxx120', 'xxx231'],
    ['E', 'xx2110', 'xx3110', 'xx4321']
  ],
  'Dominant 7': [
    ['E', '020100', '020100', '131211', 'E'],
    ['A', 'x02020', 'x01020', 'x13141', 'A'],
    ['D', 'xx0212', 'xx0213', 'xx1324', 'D']
  ],
  'Major 7': [
    ['A', 'x02120', 'x02130', 'x13241', 'A'],
    ['D', 'xx0222', 'xx0111', 'xx1234', 'D'],
    ['C', 'x32000', 'x32000', 'x43111', 'C']
  ],
  'Minor 7': [
    ['A', 'x02010', 'x02010', 'x13121', 'A'],
    ['E', '020000', '020000', '131111', 'E'],
    ['D', 'xx0211', 'xx0211', 'xx1322', 'D']
  ],
  Sus2: [
    ['A', 'x02200', 'x01200', 'x13411', 'A'],
    ['D', 'xx0230', 'xx0120', 'xx1341', 'D']
  ],
  Sus4: [
    ['D', 'xx0233', 'xx0123', 'xx1344', 'D'],
    ['E', '022200', '012300', '123411', 'E'],
    ['A', 'x02230', 'x01230', 'x12341', 'A']
  ],
  Power: [
    ['E', '022xxx', '012xxx', '134xxx'],
    ['A', 'x022xx', 'x012xx', 'x134xx'],
    ['D', 'xx023x', 'xx012x', 'xx134x']
  ]
};
