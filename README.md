# Guitar App

Planning baseline 1.0 \| v0.3 Pattern systems

A tablet-first, offline guitar fretboard explorer for combining scales, patterns, triads, chords and manual notes. Guitar App is a working name.

## Start here

- [Product requirements](docs/PRD.md)
- [Interface design](docs/UI-DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Test plan](docs/TEST-PLAN.md)
- [Approved visual mockup](assets/references/approved-mockup.png)

## Run locally

From the project root, run `node server.js` and open [the local app](http://127.0.0.1:8000/). Stop the server with Ctrl+C. Run `node --test` for the automated checks. Tested with Node.js 24. No dependency installation or build step is required.

## Foundation controls

Tap or click a position to toggle it. Tab into the board, move with the arrow keys, jump to either end of the visible range with Home or End, and toggle with Enter or Space. Fret 0 represents open strings.

Selections survive spacing, range and window size changes within the session. Narrow the fret range or scroll horizontally when the full neck exceeds the available width. Clear selection also clears positions outside the visible range. Reloading resets the session.

## Scales and labels

The app opens in A minor pentatonic with interval labels. Choose a key spelling and one of five scales. Auto follows the scale family, including minor harmony for minor blues. Major and Minor override the harmony readout without changing the practice scale. Chord suggestions come in v0.5.

Choose Notes, Intervals, Both or Colors. The legend pairs each degree with its written note. A white ring marks a manual selection. Changing keys moves the scale while selected positions stay fixed. Turn off Show scale to isolate selections. Tapping a scale tone toggles the ring. Excluding automatic notes is planned for v0.4.

## Pattern systems

| Scale | Traditional | CAGED | 3NPS |
|---|---|---|---|
| Major and minor pentatonic | 1–5 | C A G E D | — |
| Minor blues | 1–5 | C A G E D | — |
| Major and natural minor | — | C A G E D | 1–7 |

Traditional position 1 starts at the sixth-string tonic in both families. Positions ascend through the five pentatonic degrees. Minor blues adds the flat fifth to those boxes. CAGED labels follow the corresponding movable root shapes. Starting at E, the shapes ascend E, D, C, A, G. Seven-note CAGED shapes extend the pentatonic skeleton with nearby scale tones. 3NPS starts on successive scale degrees on string 6 and ascends three notes per string. Each pattern repeats every twelve frets, including partial shapes at the nut and end of the neck.

Choose any combination or use All and None. A shared position stays bright if any selected pattern includes it. Show scale alone displays the whole scale. Patterns alone displays the selected shapes. With both enabled, the unselected note policy controls the rest of the scale. Boundaries have a separate visibility policy and style. Manual selections always remain visible within the chosen fret range.

The session remembers the last system for each scale and selections for each scale/system pair. New scales keep a compatible current system or use the first available one in menu order. New pairs start with all patterns enabled. Changing key preserves the pattern IDs.

## Change control

Use the PRD as scope baseline, UI document for interaction decisions, architecture for implementation contracts and test plan for release gates. Record changes in Git and update affected documents together. Later approved decisions supersede earlier proposals. Do not copy musical positions from the mockup.
