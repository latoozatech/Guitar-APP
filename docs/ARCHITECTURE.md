# Technical architecture — v1.0

Approved stack: vanilla JavaScript ES modules, HTML5/CSS, SVG, localStorage, service worker, manifest, Git/VS Code; no backend, database, framework or required build step. Node built-in test runner. Clean rebuild; original archive unchanged.

## Data flow

UI dispatches actions → application state → pure musical derivations → layer compositor → SVG renderer. UI never directly mutates note markers. Geometry separate from musical positions. Use one physical position ID per string/fret.

## State contracts

| Domain      | Fields                                                                                                        |
|-------------|---------------------------------------------------------------------------------------------------------------|
| instrument  | tuning, fret count, spacing, visible range                                                                    |
| music       | root pitch class and spelling, tonality, scale, interval reference                                            |
| patterns    | system, selected IDs, memory by scale/system, last system per scale, note/boundary visibility, boundary style |
| triads      | root, quality, linked flag, inversion set, string group set, display                                          |
| chords      | source, root, quality, selected voicing IDs, filters                                                          |
| custom      | additions and exclusions as disjoint position ID sets, transpose mode, color mode                             |
| layers      | independent booleans for scale/pattern/triad/chord/custom                                                     |
| display     | labels, fullscreen, contextual tab                                                                            |
| preferences | schema version, theme, colors, sizes, opacity and appearance                                                  |

Session state stays in memory; appearance persists across reloads. Validate stored preferences, merge defaults, handle unavailable storage gracefully. No saved configurations in MVP.

## Musical engine

Pitch class = MIDI mod 12, C=0 through B=11. String 1 is high E; canonical tuning map 1:64, 2:59, 3:55, 4:50, 5:45, 6:40. MIDI = open MIDI + fret. Position ID `s3-f5` is MIDI 60, C. 150 positions at 24 frets including open strings. Explicit string mapping avoids array-order ambiguity. Scale definitions store semitone offsets and degree spelling: major pentatonic \[0,2,4,7,9\]; minor pentatonic \[0,3,5,7,10\]; major \[0,2,4,5,7,9,11\]; natural minor \[0,2,3,5,7,8,10\]; minor blues \[0,3,5,6,7,10\]. Use degree-based enharmonic spelling (F# major seventh E#). Retain chosen root spelling separately from pitch class.

Geometry: uniform equal fret widths; realistic fret wire position d(n)=L\*(1-2^(-n/12)); marker centers between wires; open string area separate. Recompute coordinates on resize/range/spacing, not pitches.

## Patterns

Library records stable ID, scale/system, label, reference root, string-specific fret arrays. Example A minor pentatonic position 1: strings 1,2,6 \[5,8\]; strings 3,4,5 \[5,7\]. Transpose by semitone shift, generate octave repeats and clip positions to physical range; keep distinct instance IDs for contours. Validate membership against scale and coverage. Do not infer membership from rectangular fret range. Compatibility matrix and numbering convention must be documented before release. Remember selection IDs independently of key. Generate SVG contour per instance from per-string min/max marker extents, padding and rounded joins; independently render fills/outlines and clip to viewport.

## Triads and chords

Triad offsets: major \[0,4,7\], minor \[0,3,7\], diminished \[0,3,6\], augmented \[0,4,8\]. Enumerate adjacent three-string groups, one position per string, exactly three distinct chord tones, classify inversion by lowest MIDI, filter practical spans. Example A minor root position strings 3 fret 2, 2 fret 1, 1 open. Span thresholds require validation.

Chords: algorithmic tones and diatonic harmony plus validated voicing library. Record stable ID, root, quality, type, movable flag, frets and optional fingers ordered string 6→1; -1 muted, 0 open. Example Am \[-1,0,2,2,1,0\]. Same record drives diagram and overlay. Transpose only movable shapes, validate bounds and pitches. Chord qualities and coverage in PRD; no claim library already exists.

## Compositor

Derive membership per position for each enabled layer. Precedence: enabled manual exclusion hides; enabled manual addition shows; active triad/chord shows; selected pattern shows; unselected pattern note fades/hides; scale without pattern filtering shows; otherwise hidden. Pattern layer may show its notes independently of Scale. If Scale is enabled and Patterns disabled, show all scale notes. If both enabled, pattern filter applies to scale notes; no active patterns means all scale notes use unselected policy. Shared notes visible if any selected membership. These explicit layer edge-case rules clarify prior proposals and need tests. Preserve memberships even when hidden. Interval reference controls fill/label, not membership. When reference is ambiguous (multiple chord roots), use current configured chord root; exact multi-chord behavior requires validation.

Manual transposition proposal: same string, shift by key delta, relocate by octave if outside 0–24, resolve collisions deterministically (exclusion wins); do not silently lose positions. Validate direction and collision behavior before implementation.

## SVG and events

Groups: background, pattern fills, position markers, frets, strings, pattern outlines, triad connections, markers, triad rings, chord rings, custom indicators, labels, independent hit areas. Hit areas remain active when notes hidden; keyboard access via focusable controls. Excluded markers and their attached indicators hidden; suppress connection segments to excluded endpoints (proposed). Update only affected geometry or layers where practical; prioritize correctness over optimization.

## Offline

Cache local HTML/CSS/JS/data/assets with versioned service worker; ensure complete initial cache before offline-ready indication; remove obsolete caches after activation; preserve localStorage across updates. HTTPS or localhost required. No runtime CDN dependency. Manifest and icons for installation; platform support varies.

## Planned module layout

`index.html`, `manifest.json`, `service-worker.js`, `package.json` (ES modules/tests); `css/` variables/layout/controls/fretboard/panels/themes; `js/core/` music-theory, note-spelling, fretboard, scales, patterns, triads, chords, transposition; `js/data/` tunings, intervals, scale-library, pattern-library, chord-library; `js/state/` app-state, actions, defaults, preferences; `js/rendering/` svg-renderer, geometry, layer-compositor, pattern-boundaries, note-renderer, triad-renderer, chord-renderer; `js/ui/` toolbar, pattern-controls, layer-controls, triad-panel, chord-panel, custom-panel, appearance-panel, fullscreen; `js/utils/` validation/storage; `tests/`. Create modules when needed, not empty placeholders.
