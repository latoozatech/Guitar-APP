# Test plan — v1.0

Status: planned, not executed. Use Node built-in test runner for pure modules; manual browser/device tests for visual and PWA behavior. Record actual browser, OS, viewport, result and evidence. All MVP tests must pass before release.

| ID    | Scenario                    | Expected result                                                      |
|-------|-----------------------------|----------------------------------------------------------------------|
| AT-01 | Standard fretboard          | 150 unique positions; correct MIDI for all strings/frets             |
| AT-02 | Switch spacing              | Same IDs/pitches/selections; realistic wire positions follow formula |
| AT-03 | A minor pentatonic          | A C D E G only; correct intervals                                    |
| AT-04 | Change key                  | Correct transposition and pattern repeats                            |
| AT-05 | Patterns 1+2                | Both emphasized                                                      |
| AT-06 | Patterns 3+5                | Nonadjacent selection works                                          |
| AT-07 | Fade unselected             | Configured opacity; shared active notes full                         |
| AT-08 | Hide unselected             | Only active pattern notes unless another layer shows them            |
| AT-09 | Overlap                     | One marker per position; both boundaries identifiable                |
| AT-10 | Contours                    | String-specific geometry, correct clipping and spacing               |
| AT-11 | Tap hidden position         | Manual addition visible                                              |
| AT-12 | Change scale/pattern        | Overrides preserved                                                  |
| AT-13 | Keep position on key change | Same physical IDs                                                    |
| AT-14 | Transpose overrides         | Correct pitch shift; octave/boundary cases validated                 |
| AT-15 | Labels                      | All four modes preserve selections                                   |
| AT-16 | Triad inversion             | Three correct tones; lowest MIDI determines inversion                |
| AT-17 | Unlinked triad root         | Scale unchanged                                                      |
| AT-18 | Chord selection             | Valid voicings and matching diagrams                                 |
| AT-19 | Change voicing              | Other layers unchanged                                               |
| AT-20 | All layers                  | One marker with independent indicators                               |
| AT-21 | Interval colors             | Correct semitone colors update                                       |
| AT-22 | Pattern colors              | Regions change independently                                         |
| AT-23 | Reload                      | Appearance restored                                                  |
| AT-24 | Offline after setup         | All core functionality available                                     |
| AT-25 | Tablet touch                | No mouse dependency; accurate taps                                   |
| AT-26 | Hide/restore layer          | Configuration preserved                                              |
| AT-27 | Reset appearance            | Defaults restored without musical reset                              |
| AT-28 | Key-based chords            | Correct diatonic suggestions; independent practice scale             |
| AT-29 | Interval reference          | Fill/labels change, membership unchanged                             |
| AT-30 | Keyboard                    | Focus and activation accessible                                      |
| AT-31 | Pattern system switch       | Remember selections; incompatible disabled; restore on return        |
| AT-32 | Boundary settings           | Show/Fade/Hide independent of notes; fill/outline/both/off           |
| AT-33 | Manual exclusion            | Hide across layers; restore; Custom off bypasses overrides           |
| AT-34 | Clear/reset overrides       | Clear additions and exclusions independently                         |
| AT-35 | Triad multi-select          | Arbitrary inversion and string-group combinations                    |
| AT-36 | Tabs/fullscreen             | State preserved; controls accessible                                 |
| AT-37 | Responsive                  | Desktop/tablet usable; portrait scrolls rather than crushes frets    |
| AT-38 | Storage errors/update       | Invalid data falls back; cache update preserves preferences          |
| AT-39 | Layer edge cases            | Scale-only, patterns-only, both, neither, no selected patterns       |
| AT-40 | All occurrences             | Selected pitch class highlights every matching position              |

## Musical test matrix

Test all 60 scale/root combinations; enharmonic examples A major C#, Bb major D, C minor Eb, F# major E#. Verify pattern library membership, repeated instances, overlap, numbering and compatibility for every supported scale/system/root. Validate triad qualities × 12 roots × 3 inversions × 4 string groups, including open positions and practical spans. Validate every chord library record for required tones, muted/open strings, fret bounds, fingering feasibility and diagram parity; validate transposed movable shapes. Diatonic harmony: major I ii iii IV V vi vii°; natural minor i ii° III iv v VI VII. Test Auto and explicit tonality.

## Visual and device checks

Compare against approved mockup for hierarchy, not note positions. Test tablet landscape first, desktop and mobile portrait/landscape; both spacings, 24 frets and zoomed ranges, dense overlaps, dark/light, custom colors, readable labels, keyboard focus, touch hit areas, no color-only state. Confirm no duplicated fret numbers. Test install and offline reload after complete cache, updates, and storage unavailable. Actual target device/browser matrix remains to be established.

## Release record template

Test ID \| build/tag \| device/browser \| expected \| actual \| pass/fail \| evidence \| defect ID. No tests have been run for this planning package.
