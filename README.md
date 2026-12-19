# Guitar App

Planning baseline 1.0 \| v0.1 Foundation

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

This milestone uses sharp names for accidentals. Key-aware spelling and musical layers follow in later milestones. Offline installation is planned for v0.6.

## Change control

Use the PRD as scope baseline, UI document for interaction decisions, architecture for implementation contracts and test plan for release gates. Record changes in Git and update affected documents together. Later approved decisions supersede earlier proposals. Do not copy musical positions from the mockup.
