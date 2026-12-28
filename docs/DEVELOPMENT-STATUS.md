# Guitar App development status

**2026-12-27 · v0.9.0-beta.6 · Beta integration and validation**

See [HANDOFF.md](../HANDOFF.md) for the current working tree and next action.

Development paused after publishing the pinned header to GitHub. Milestones
v0.1 through v0.6 are complete. The current milestone is v0.9. Keep v1.0
pending until the [release checks](TEST-PLAN.md#remaining-release-checks)
are complete, blockers are resolved and the user approves release.

## Completed functionality

- The interactive SVG fretboard covers 150 positions in standard tuning.
  Startup and Reset view show an empty neck through fret 15. Full neck
  extends to fret 24. Uniform and realistic spacing preserve selections.
- Five scales, key and tonality controls, interval and note labels, pitch
  highlighting and Traditional, CAGED and 3NPS patterns are available.
  New scale/system pairs start with the first pattern. The session remembers
  subsequent selections, including multiple patterns and None.
- Independent scale, pattern, triad, chord and manual layers share markers.
  Manual edits support additions, exclusions and optional transposition.
  Triads support inversions and string groups. Chords include diagrams,
  filters and multiple voicings. Current key chords follow their degree.
  Custom chords stay fixed. Linked triads follow the root with independent quality.
- The pinned header keeps Key and workspace controls accessible while scrolling.
  Hide controls retains Key and Show controls. Contextual panels open on
  activation and collapse independently. Reset view preserves manual edits.
- Appearance settings and legend color edits persist locally. Zoom spans
  75–200% and marker radius reaches 26. Fullscreen, optional screen wake lock,
  installable PWA assets, offline caching and the Pages subpath are implemented.

## Latest validation

| Check | Result for beta.6 |
| --- | --- |
| Node regression suite, 2026-12-27 | Node 24.21.0, 43 passed, 0 failed, 0 skipped |
| Local headless Edge, 2026-12-20 | 9 of 9 viewport sizes passed, including pinned header access after scrolling, first-string visibility and full-neck hit testing in both spacings. No browser rerun on December 27. |
| Hosted HTTPS, 2026-12-27 | The app entry point and service worker returned HTTP 200. The worker source declares beta.6. Browser activation, installation and device checks remain open. |

Run `node --test` from the repository root. Start `node server.js` and open
[the app](http://127.0.0.1:8000/), [Pages preview](http://127.0.0.1:8000/Guitar-APP/)
or [browser checks](http://127.0.0.1:8000/tests/beta.html). The browser checks
page is a test harness. The [beta.6 validation record](TEST-PLAN.md#beta6-validation-record)
follows the historical December 19 results.

## Known bugs and limitations

- No unresolved reproducible defect was recorded at handoff. BETA-01
  (stale keyboard focus) was fixed and its regression check passes.
- Large markers can require scrolling. Zoom below 100% reduces tap targets.
  Browser geometry checks cannot establish touch comfort on real devices.
- A key change can temporarily hide surplus voicings when distinct matches
  are unavailable. The Chords panel reports the count. Manual transposition
  can merge coincident edits permanently, with exclusions taking priority.
- Appearance is stored per browser and origin. Musical selections reset on
  reload. Offline use requires an initial online load. A waiting worker may
  require closing older tabs. Wake lock requires a supported secure context
  and can be interrupted by device power settings or a hidden tab.

## Outstanding decisions

No blocking design decision is recorded. Review tablet feedback before
changing the header or touch sizing again. A separate How to tab remains
a [post-MVP idea](ROADMAP.md#future-enhancement-beyond-the-mvp).

## Git synchronization

Verified on 2026-12-27 against [public origin](https://github.com/latoozatech/Guitar-APP).
Local `master`, remote `refs/heads/master` and the commit referenced by
annotated tag `v0.9.0-beta.6` all matched
`16c4d70521306838314463797e34f891be223674`. This comparison covers committed
the application baseline before the documentation checkpoint. See the
[handoff](../HANDOFF.md) for instructions to verify the current branch.

## Pending tasks in recommended order

1. Verify the active beta.6 worker in a browser on [GitHub Pages](https://latoozatech.github.io/Guitar-APP/).
   Check module loading, excluded paths, manifest, icons, worker scope, installation,
   offline relaunch and updates with saved colors on a physical tablet.
2. Test both orientations, fullscreen, pinned controls while scrolled,
   first and last frets, large markers at 75% and 100%, dense layers,
   both themes, legend edits, Reset view and wake lock across tab switches.
3. Verify Am → Bm → Am and fixed custom chords, triad source switching,
   panel behavior, keyboard navigation and screen-reader announcements.
   Check representative chord and triad fingerings on an instrument.
4. Record device, browser, build, outcomes and defects in [TEST-PLAN.md](TEST-PLAN.md).
   Resolve release blockers, rerun regression checks and prepare release
   notes and limitations for user review before advancing to v1.0.
