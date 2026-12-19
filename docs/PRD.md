# Product requirements — v1.0 consolidated

Status: working baseline incorporating subsequent approved UI decisions. Personal practice first; eventual public release. Primary device: landscape tablet. Desktop and mobile supported. Core principles: explore, connect, combine, customize, simplify.

## MVP requirements

| ID family | Requirements                                                                                                                                                                                                                                                                                                                                                                                     |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FB        | Six strings, standard EADGBE, frets 0–24, individually interactive positions even when hidden; highlight all occurrences of a note; fret numbers and markers; selectable visible fret range, zoom, fullscreen; uniform and realistic spacing; touch and mouse; preserve selections across appearance changes.                                                                                    |
| MT        | All 12 pitch classes; absolute pitches, interval calculation, scale and chord tones, diatonic harmony, enharmonic spelling, transposition and independent roots; extensible libraries.                                                                                                                                                                                                           |
| ND        | Note names, intervals, both, colors only; root displayed as 1; selectable interval reference; readable labels.                                                                                                                                                                                                                                                                                   |
| SC        | Root dropdown; Auto/Major/Minor tonality independent of practice scale; all 12 keys; automatic transposition; preserve unrelated layers.                                                                                                                                                                                                                                                         |
| PT        | Traditional five pentatonic positions, CAGED five shapes, seven 3NPS positions for compatible scales; arbitrary multiple selections, All/None; remember selections per scale/system during session; incompatible systems visible but disabled, compatible fallback and restoration; repeat across octaves; shared notes visible if any active pattern contains them; string-specific membership. |
| PV        | Independent colored irregular contours, fill/outline/both/off; overlap distinguishable; unselected boundaries Show/Fade/Hide independently of unselected notes Fade/Hide; adjustable opacity; both spacings; custom notes do not change contours.                                                                                                                                                |
| MN        | Add/remove manual notes and exclude/restore automatic notes by tapping; hidden/faded positions interactive; preserve overrides across scale/pattern changes; clear additions, restore exclusions, reset all; independent visibility; interval or custom color; key change Keep Position or Transpose.                                                                                            |
| TR        | Major/minor/diminished/augmented triads; independent or linked root; multiple inversions and adjacent string groups independently selected; All/None; playable shapes across neck; notes or connected shapes; independent layer.                                                                                                                                                                 |
| CH        | Key-based diatonic suggestions with Roman numerals, independent custom chords; multiple playable voicings selected independently; open/barre/movable/partial and applicable CAGED shapes; region filter; conventional diagrams, open/muted strings, optional fingering; independent overlay.                                                                                                     |
| VL        | Scale, pattern, triad, chord and custom layers independently visible and combinable; preserve hidden configurations; one marker per physical position; independent roots and interval reference; independent resets.                                                                                                                                                                             |
| AP        | Dark/light presets; customizable fretboard, frets, strings, thickness, position markers; circle/square/rounded-square notes, size, opacity, borders, label size/color; all 12 interval colors, pattern colors, triad/chord/custom indicators; fade opacity; color pickers, restore defaults, persistent appearance.                                                                              |
| UX        | Full-width horizontal workspace; labeled controls, minimal navigation, touch targets, immediate feedback, keyboard access, contrast and non-color cues; responsive layouts.                                                                                                                                                                                                                      |
| SYS       | PWA, local calculations and libraries, offline after initial setup, installable on compatible devices, no account/backend, local preferences with schema migration, licensed assets.                                                                                                                                                                                                             |

## Initial musical library

| Scale            | Intervals        |
|------------------|------------------|
| Major pentatonic | 1 2 3 5 6        |
| Minor pentatonic | 1 b3 4 5 b7      |
| Major            | 1 2 3 4 5 6 7    |
| Natural minor    | 1 2 b3 4 5 b6 b7 |
| Minor blues      | 1 b3 4 b5 5 b7   |

Chord qualities: major, minor, diminished, augmented, dominant 7, major 7, minor 7, sus2, sus4, power. Diatonic suggestions follow underlying major/natural-minor harmony, not pentatonic membership. Example C major: I C, ii Dm, iii Em, IV F, V G, vi Am, vii° Bdim.

## Deferred scope

Audio, metronome, alternate tunings, left-handed mode, saved practice configurations, custom scales, harmonic/melodic minor and modes, exercises, progress/history, progressions, backing tracks, microphone detection, cloud sync and accounts. Undo/redo is optional pending effort; not a release requirement.

## References and limitations

Original web-fretboard-projectv0.0.08.zip remains unchanged. Clean rebuild; retain useful concepts, replace grid/range-only patterns and mutually exclusive modes. External reference: Guitar Fretboard (Google Play package com.slaverygames.guitarfretboard; YouTube Iez0kzRObP8). User reports confusing navigation and missing individual/multiple pattern selection, overlapping boundaries and triads; not independently verified. Approved mockup is visual only, not musical data.

## Open validation

Pattern numbering and compatibility matrix, practical voicing coverage, triad span rules, contour readability, exact palette, out-of-range transposition and browser/device performance require validation. See test plan. No production implementation yet.
