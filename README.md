# Guitar App

Planning baseline 1.0 \| v0.9 Beta validation

A tablet-first, offline guitar fretboard explorer for combining scales, patterns, triads, chords and manual notes. Guitar App is a working name.

## Start here

- [Session handoff](HANDOFF.md) and [development status](docs/DEVELOPMENT-STATUS.md)
- [Product requirements](docs/PRD.md)
- [Interface design](docs/UI-DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Test plan](docs/TEST-PLAN.md)
- [Approved visual mockup](assets/references/approved-mockup.png)

## Run locally

From the project root, run `node server.js` and open [the local app](http://127.0.0.1:8000/). Stop the server with Ctrl+C. Run `node --test` for the automated checks. Tested with Node.js 24. No dependency installation or build step is required.

For beta validation, open [the local browser checks](http://127.0.0.1:8000/tests/beta.html) while the server is running. The [test plan](docs/TEST-PLAN.md) records viewport coverage and outstanding device checks.

## Foundation controls

With Custom enabled, tap or click a position to edit it. Tab into the board, move with the arrow keys, jump to either end of the visible range with Home or End, and edit with Enter or Space. Fret 0 represents open strings.

Edits survive spacing, range and window size changes within the session. Narrow the fret range or scroll horizontally when the full neck exceeds the available width. Clear and reset actions also affect positions outside the visible range. Reloading resets the session.

## Scales and labels

The app opens on an empty fretboard through fret 15. Tap Full neck to extend it to fret 24. Tap any position to add a note, enable Show scale for A minor pentatonic, or enable Patterns to reveal the pattern controls and boundaries. Auto follows the scale family, including minor harmony for minor blues. Major and Minor change the harmony and diatonic chord suggestions while keeping the practice scale fixed.

Choose Notes, Intervals, Both or Colors. The legend shows the practice scale relative to the selected interval reference. Changing the reference changes colors and labels while keeping the same positions visible.

## Pattern systems

| Scale | Traditional | CAGED | 3NPS |
|---|---|---|---|
| Major and minor pentatonic | 1–5 | C A G E D | — |
| Minor blues | 1–5 | C A G E D | — |
| Major and natural minor | — | C A G E D | 1–7 |

Traditional position 1 starts at the sixth-string tonic in both families. Positions ascend through the five pentatonic degrees. Minor blues adds the flat fifth to those boxes. CAGED labels follow the corresponding movable root shapes. Starting at E, the shapes ascend E, D, C, A, G. Seven-note CAGED shapes extend the pentatonic skeleton with nearby scale tones. 3NPS starts on successive scale degrees on string 6 and ascends three notes per string. Each pattern repeats every twelve frets, including partial shapes at the nut and end of the neck.

Choose any combination or use All and None. A shared position stays bright if any selected pattern includes it. Show scale alone displays the whole scale. Patterns alone displays the selected shapes. With both enabled, the unselected note policy controls the rest of the scale. Boundaries have a separate visibility policy and style.

The session remembers the last system for each scale and selections for each scale/system pair. New scales keep a compatible current system or use the first available one in menu order. New pairs start with the first pattern only (1 for Traditional and 3NPS, C for CAGED). Changing key preserves the pattern IDs.

## Triads and custom notes

Enabling Triads, Chords or Custom Notes opens its panel. Tap Collapse or the tab again to close it. Layer checkboxes control visibility independently. Triads start linked to the key with Minor quality, root position and strings 1–2–3. Choose Custom for a separate root or Current key to follow the main key. Quality stays independent. Combine any inversions and adjacent string groups. The green ring identifies a triad tone. Connected Shapes joins adjacent visible endpoints of each voicing.

The generator uses close voicings inside one octave, one of each tone and a maximum four-fret difference including open strings. The lowest MIDI pitch determines inversion. This is a reach estimate and individual comfort varies.

Tap a blank or faded position to add a note (white diamond). Tap a fully visible automatic note to exclude it across layers. Tap the same position to remove an addition or restore an exclusion. Turning Custom off bypasses edits and pauses editing. The Custom Notes panel lists edits and supports separate clearing, resetting and custom fill color.

Keep Position is the default. Transpose moves both kinds of edits on the same string by the shortest key change, moving up for a tritone. Positions outside frets 0–24 move one octave back into range. Coincident edits merge, with exclusions taking precedence. A message reports merged edits. Changing the key back cannot separate merged edits.

## Chords

Open Chords and enable Show chords. Current key offers seven diatonic triads from major or natural minor harmony. Custom lets you choose an independent root and quality. Tap one or more diagrams to overlay their positions with dashed gold rings. To isolate chords, switch off the other layers. Triads and chords can share one marker with concentric rings.

Diagrams run from low E on the left to high E on the right. × means muted and ○ means open. Numbers inside dots indicate suggested fingers. A horizontal band joins notes stopped by the same finger. The number beside a shifted diagram gives its first fret. The row below lists actual frets.

Shape filters include open, barre, movable, partial and applicable CAGED families. Numbered regions filter by the lowest sounding fret position (including zero). Visible range requires every sounding string to fit. Scroll horizontally for more diagrams. Some combinations have no matching shape.

Current key selections follow their Roman numeral when harmony changes. The app prefers the original shape, then a similar voicing. Extra shapes without a distinct match are temporarily hidden and return when available. Custom selections stay on their original frets. Remove an individual selection below the diagrams or use Clear voicings. With several chords selected, Chord root uses the chord currently being browsed. Manual exclusions still hide overlapping markers.

The local library derives 708 voicings from standard-tuning templates across ten qualities and twelve roots. Suggested fingerings are mechanically checked for valid frets, finger numbers and barre consistency. Reach and comfort vary, particularly high on the neck.

## Appearance and practice view

Settings opens the appearance panel. Choose a light or dark interface, then adjust the neck, markers, labels, interval and pattern colors, indicators and fading. Automatic contrast picks light or dark text for each marker. Restore defaults affects appearance only. Appearance saves in local storage on this browser and origin. If storage is blocked, changes last for the session. Musical selections reset when reloading.

Highlight marks all occurrences of a pitch class with a triangle, including positions outside the active scale. Manual exclusions take priority. Zoom ranges from 75% to 200%. Larger markers (up to radius 26) increase spacing and may require scrolling. Tap a note in the lower legend to edit its interval color across keys.

Hide controls leaves the neck, an editable Key selector and a Show controls button in either windowed or fullscreen mode. Startup and Reset view use frets 0–15, uniform spacing and 100% zoom. It hides overlays and preserves your key, selections, manual edits and appearance.

Settings → Keep screen awake requests a screen wake lock for this session while the app is visible. Use HTTPS or localhost. Device power settings may interrupt it.

## Offline use

Open the app on localhost or HTTPS and wait for **Offline ready** before disconnecting. Use the same browser profile and URL for offline access. Use the browser's install option where supported. Clearing site data removes the offline cache and appearance preferences. Installation and physical device behavior vary by browser.

The service worker tries the network first and falls back to its installed files. When publishing changed application files, increment the cache revision in `service-worker.js` and keep the file list current. Close all existing app tabs to let a waiting update activate, then reopen. Run `node --test` to check shell coverage and preference handling.

## GitHub Pages deployment

The expected project URL is `https://latoozatech.github.io/Guitar-APP/`. Preserve capitalization and the trailing slash. The app uses relative browser assets and ES modules. The manifest identity, launch URL and worker scope resolve inside the project directory. No build step or Node process is needed on GitHub Pages.

1. Run `node --test` and `node server.js`. Check both [local root](http://127.0.0.1:8000/) and [Pages preview](http://127.0.0.1:8000/Guitar-APP/).
2. The repository and Pages site are public. Review the files included in the site before publishing. See [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
3. After release approval, use Settings → Pages → Deploy from a branch, select `master` and `/ (root)`, and save. The root `_config.yml` excludes local tooling, tests, planning documents and reference artwork from branch publishing. Future pushes to that branch can update the website.
4. Enable [Enforce HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) and complete the hosted checks in [the test plan](docs/TEST-PLAN.md). The hosted origin needs its own initial online visit and has separate browser storage from localhost.

## Change control

Use the PRD as scope baseline, UI document for interaction decisions, architecture for implementation contracts and test plan for release gates. Record changes in Git and update affected documents together. Later approved decisions supersede earlier proposals. Do not copy musical positions from the mockup.
