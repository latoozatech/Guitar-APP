# Guitar App

Planning baseline 1.0 \| Development not started

A tablet-first, offline guitar fretboard explorer for combining scales, patterns, triads, chords and manual notes. Guitar App is a working name.

## Start here

- [Product requirements](docs/PRD.md)
- [Interface design](docs/UI-DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Test plan](docs/TEST-PLAN.md)
- [Approved visual mockup](assets/references/approved-mockup.png)

## Development setup (planned)

Extract this archive into a new folder, open it in VS Code, and initialize Git with `git init`. Keep the original v0.0.08 archive unchanged. Once v0.1 contains an index.html, serve the folder with a local HTTP server (for example `python -m http.server 8000`) and open localhost:8000. Node.js will be used for automated tests; configure ES modules in package.json before running `node --test`. Production PWA hosting requires HTTPS. No application code, repository initialization or tests are included in this planning package.

## Change control

Use the PRD as scope baseline, UI document for interaction decisions, architecture for implementation contracts and test plan for release gates. Record changes in Git and update affected documents together. Later approved decisions supersede earlier proposals. Do not copy musical positions from the mockup.
