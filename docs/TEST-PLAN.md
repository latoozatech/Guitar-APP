# Test plan — v1.0

Status: beta validation in progress. Use the Node built-in test runner, browser integration checks and manual device tests. Record actual browser, OS, viewport, result and evidence. All MVP tests must pass before release.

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

## v0.6 deployment acceptance — AT-24 and AT-38

Run `node --test tests/deployment.test.js tests/offline.test.js` followed by `node --test`. Use `node server.js` for the browser checks. The HTTPS worker test simulates the project URL without contacting GitHub.

| Check | Acceptance criterion | Evidence |
|---|---|---|
| Local server and Pages mount | Both `/` and `/Guitar-APP/` serve the entry point, linked assets and transitive ES module imports with compatible media types. The project directory redirects to its slash form. | Passed in Node with the real local server. |
| Manifest and icons | Standalone display, app ID, scope and start URL resolve to the mount. Both PNG icons have their declared 192 and 512 pixel dimensions. | Passed at both simulated scopes. |
| Offline and updates | Every shell resource including query-string variants is available offline. Unrelated scopes are untouched. Incomplete installs never replace the working cache. | Passed in the worker tests. |
| Browser preview | Open `http://127.0.0.1:8000/Guitar-APP/`, wait for Offline ready, stop the server, verify refusal and reload normally. | Edge on Windows offered installation and loaded the fretboard offline with the server stopped. Server restarted. |
| Hosted HTTPS | Open `https://latoozatech.github.io/Guitar-APP/`. Confirm HTTPS, no mixed content, missing assets or module errors, and worker URL and scope ending in `/Guitar-APP/service-worker.js` and `/Guitar-APP/`. Check excluded files are absent. | 2026-12-27 HTTP check passed for the entry point and worker (200, beta.6 worker source). Browser, scope and exclusion checks pending. |
| Installed app | Install from the hosted URL, inspect the icon, launch standalone offline and exercise layers. After updating, close old tabs, reopen and verify the new cache and saved colors. | Device installation, offline launch and update pending. |

## Musical test matrix

Test all 60 scale/root combinations; enharmonic examples A major C#, Bb major D, C minor Eb, F# major E#. Verify pattern library membership, repeated instances, overlap, numbering and compatibility for every supported scale/system/root. Validate triad qualities × 12 roots × 3 inversions × 4 string groups, including open positions and practical spans. Validate every chord library record for required tones, muted/open strings, fret bounds, fingering feasibility and diagram parity; validate transposed movable shapes. Diatonic harmony: major I ii iii IV V vi vii°; natural minor i ii° III iv v VI VII. Test Auto and explicit tonality.

## Visual and device checks

Compare against approved mockup for hierarchy, not note positions. Test tablet landscape first, desktop and mobile portrait/landscape; both spacings, 24 frets and zoomed ranges, dense overlaps, dark/light, custom colors, readable labels, keyboard focus, touch hit areas, no color-only state. Confirm no duplicated fret numbers. Test install and offline reload after complete cache, updates, and storage unavailable. Actual target device/browser matrix remains to be established.

## Release record template

Test ID \| build/tag \| device/browser \| expected \| actual \| pass/fail \| evidence \| defect ID.

## Beta record — 2026-12-19

Local v0.9 candidate based on v0.6.0 (`617726a`). Windows build 26300, Microsoft Edge 159.0.4402.55. Run `node --test` from the project root. Start `node server.js` and open [the browser checks](http://127.0.0.1:8000/tests/beta.html). The checks use a fresh practice session in a same-origin frame for each size. They do not change saved appearance.

| Coverage | Expected result | Observed result |
|---|---|---|
| Node regression and musical review | All suites pass | 34 passed, 0 failed. Includes empty startup, 60 scale/key pairs plus aliases, 170 pattern combinations, 576 triad cases and 708 voicing records. |
| Startup | No note markers, pattern toolbar or legend until enabled | Passed at all six sizes. Scale and Patterns controls restored the layers. |
| AT-02, 09, 15, 20, 26, 33, 37 | Preserve selections, show one marker per position and respect exclusions | Passed at all six sizes, including dense 3NPS with both labels, triads, a chord and manual edits. |
| AT-25, 37 | All cell centers target the correct string and fret without page overflow | 1,800 center checks passed across both spacings and six sizes. Physical touch remains pending. |
| AT-30 | Direct focus, Enter, arrow keys, End and Space address the intended cell | BETA-01 reproduced at all six sizes. Fixed stale focus tracking in js/app.js. All six passed the rerun using synthetic key events. |
| AT-23, 24, 36, 38 | Appearance survives reload, offline shell loads and fullscreen controls work | Earlier v0.6 Edge check passed with server stopped. Beta cache inventory, offline fallback and failed installation passed in Node. Installed update on hardware remains pending. |

Edge frame sizes in CSS pixels were 1366×768, 1024×768, 768×1024, 844×390, 390×844 and 320×640. Each completed the full browser suite. These runs check geometry and interactions. They do not establish physical playability or visual comfort.

### Beta.6 validation record

- 2026-12-20, local headless Edge, `tests/beta.html` at `16c4d70`. All nine viewport runs passed. The six earlier sizes were joined by 1440×900, 1280×800 and 1180×820. Checks include initial range, pattern selection, tablet toolbar wrapping, pinned header access and first-string clearance.
- 2026-12-27, Windows, Node 24.21.0, `node --test` at the same application revision. 43 passed, 0 failed, 0 skipped. The HTTPS checks above inspected responses only.

### Remaining release checks

- Check radius 26 at 75% and 100%, edit a legend color and verify it in Settings after reload. Try Hide controls and Show controls in both fullscreen and normal mode.
- Switch Am to Bm and back with Current key, then verify a Custom chord stays fixed. Check triad root switching, automatic panel opening, Collapse and Reset view. Restore hidden edits by enabling Custom Notes.
- On HTTPS enable Keep screen awake, wait past the tablet timeout, switch away and back, then disable it and confirm normal sleep resumes.
- Test a physical tablet in both orientations, including touch at the nut and fret 24, scrolling, dense overlaps, both themes and fullscreen.
- Install the PWA from a supported secure origin, launch offline, then check a version update with saved colors. Close older app tabs to allow a waiting service worker to activate.
- Check screen-reader announcements and physical keyboard navigation on target hardware. Review representative transposed chord and triad fingerings on an instrument.
