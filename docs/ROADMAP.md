# Development roadmap — v1.0

See [development status](DEVELOPMENT-STATUS.md) for the active milestone and remaining checks. Each release is a working, independently testable increment. No calendar estimates assumed.

| Release | Scope                                                                                                                                    | Exit gate                                                          |
|---------|------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------|
| v0.1    | Git, layout, state, pitch utilities, 150 positions, SVG, uniform/realistic spacing, individual interaction, dark theme, responsive shell | Correct pitch/geometry and usable touch/mouse/keyboard interaction |
| v0.2    | Scale definitions, key/tonality, labels, spelling                                                                                        | All five scales in 12 keys validated                               |
| v0.3    | Pattern libraries, selection memory, compatibility, contours, overlap, fading                                                            | Validated patterns and independent selection behavior              |
| v0.4    | Manual additions/exclusions, compositor, triads, interval reference                                                                      | Combined layers and inversion tests pass                           |
| v0.5    | Chord library, diatonic suggestions, diagrams, voicing selection and filters                                                             | Validated playable voicings and independent overlays               |
| v0.6    | Appearance settings, persistence, fullscreen, responsive refinements, PWA                                                                | Offline and preference tests pass                                  |
| v0.9    | Beta integration, musical review, accessibility and device tests                                                                         | All MVP acceptance criteria pass or documented blockers resolved   |
| v1.0    | Release                                                                                                                                  | Validated MVP, documented limitations and release notes            |

## v0.1 implementation order

1.  Initialize new Git repository; preserve original archive.
2.  Establish minimal ES module structure and test runner.
3.  Create state/defaults and pure pitch/position utilities.
4.  Generate standard tuning positions and test all 150.
5.  Implement SVG geometry, strings, frets, open positions and markers.
6.  Implement both spacings and responsive visible range.
7.  Implement hit areas and basic manual selection.
8.  Build horizontal shell and dark theme from approved mockup; clearly mark unavailable controls rather than imply functionality.
9.  Test touch, mouse, keyboard and resizing; commit/tag working version.

## Future enhancement beyond the MVP

Consider a separate How to tab for control explanations and practice examples. Include how Auto follows the scale and how Major or Minor changes the harmony while keeping the practice notes fixed. Keep this guidance out of the fretboard toolbar.

## Governance

Build one milestone at a time. Run regression tests before tagging. Document deviations from PRD/UI and resolve material scope changes before coding them. Introduce layer-ready state early even when layers are not yet implemented. Validate musical data before release. Do not treat optional undo/redo or deferred features as MVP blockers.
