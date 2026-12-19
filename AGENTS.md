# Guitar App — Development Instructions

## 1. Project overview

This project is a tablet-first, offline-capable guitar
fretboard practice application.

The product requirements, architecture and visual design
have been established before development.

The objective is to implement the approved MVP incrementally
without introducing unnecessary complexity or scope changes.

## 2. Required project references

Before implementing any feature, review:

- README.md
- docs/PRD.md
- docs/UI-DESIGN.md
- docs/ARCHITECTURE.md
- docs/ROADMAP.md
- docs/TEST-PLAN.md
- assets/references/approved-mockup.png

These documents are the project's source of truth.

If requirements conflict, identify the conflict and request
clarification before making significant changes.

The visual mockup is a design reference, not a source of
musically accurate fretboard positions.

## 3. Approved technology stack

- Vanilla JavaScript
- ES Modules
- HTML5
- CSS3
- SVG fretboard rendering
- Local Storage
- Progressive Web App
- Service Worker
- Web App Manifest
- Node.js built-in test runner
- Git version control

Do not introduce frameworks, external dependencies, databases,
backends or build tools without approval.

## 4. Architecture rules

- Separate musical logic from rendering.
- Maintain a centralized application state.
- Use modular JavaScript files.
- Keep UI controls independent of musical calculations.
- Use independent visualization layers.
- Keep physical fretboard positions separate from visual
  coordinates.
- Define patterns using string-specific note positions.
- Never represent patterns solely as rectangular fret ranges.
- Avoid unnecessary duplication of musical data.
- Design for future extensibility without overengineering.

## 5. Functional principles

- Musical layers must operate independently.
- Multiple patterns can be selected simultaneously.
- Adjacent and nonadjacent patterns must be supported.
- Shared notes must not produce duplicate markers.
- Pattern boundaries must support overlapping regions.
- Changing one layer must not reset unrelated layers.
- Hidden notes must remain interactive.
- Manual additions and exclusions must be supported.
- Appearance preferences must persist locally.
- Core MVP functionality must work offline.
- Musical accuracy takes priority over visual approximation.

## 6. User interface principles

Follow the approved visual mockup and UI specification.

- Dark theme with orange interface accents.
- Full-width horizontal fretboard.
- Tablet landscape as the primary layout.
- High E string at the top.
- Nut on the left.
- Compact dropdowns for musical selections.
- Independent colored pattern buttons.
- Clearly labeled musical controls.
- Minimal use of ambiguous icons.
- Independent layer visibility controls.
- Collapsible tabbed contextual panels.
- Customizable interval and pattern colors.
- Support uniform and realistic fret spacing.
- Maintain readable contrast and touch-friendly controls.

Do not redesign the approved interface without justification
and user approval.

## 7. Development workflow

Follow the milestones defined in docs/ROADMAP.md.

Implement one milestone at a time.

Before implementation:

1. Review relevant project documentation.
2. Inspect existing files and Git status.
3. Identify the current development milestone.
4. Explain the proposed implementation briefly.
5. Identify any blockers or requirement conflicts.

During implementation:

1. Create only the files needed for the current milestone.
2. Keep changes focused and manageable.
3. Preserve previously working functionality.
4. Write appropriate automated tests.
5. Avoid implementing features from future milestones.
6. Do not modify unrelated files.

After implementation:

1. Run relevant automated tests.
2. Report test results accurately.
3. Summarize files created or modified.
4. Identify known limitations.
5. Provide instructions for manual validation.
6. Wait for user approval before advancing to the next
   milestone.

## 8. Coding standards

- Use descriptive English names.
- Prefer small, focused functions.
- Avoid unnecessary global variables.
- Avoid duplicated logic.
- Avoid unexplained magic numbers.
- Use constants for musical definitions.
- Document complex musical calculations.
- Use CSS variables for configurable appearance.
- Handle invalid inputs gracefully.
- Maintain accessibility and keyboard interaction.

Do not use placeholder implementations that appear to be
completed functionality.

## 9. Musical validation

Validate musical calculations independently of the UI.

- Standard tuning: E2 A2 D3 G3 B3 E4.
- String 1 is high E.
- String 6 is low E.
- Support frets 0 through 24.
- Validate all 150 physical fretboard positions.
- Use numeric pitch classes internally.
- Preserve absolute pitch for inversion calculations.
- Use context-aware enharmonic spelling.
- Validate scale and chord interval formulas.
- Validate pattern membership and transposition.
- Validate triad inversions and chord voicings.

Never assume generated musical data is correct without
validation.

## 10. Git and version control

- Inspect Git status before making changes.
- Preserve the initial planning baseline.
- Never delete or overwrite unrelated user changes.
- Do not perform destructive Git operations.
- Do not commit or push changes without user approval.
- Recommend descriptive commit messages.
- Recommend version tags after validated milestones.

## 11. Decision-making authority

The user has delegated routine technical and UI implementation
decisions where they remain consistent with the approved
project documentation.

Make reasonable decisions independently when they are:

- Reversible.
- Within the approved MVP scope.
- Consistent with the approved architecture.
- Consistent with the approved visual direction.

Request approval for:

- New dependencies.
- Architecture changes.
- Significant interface changes.
- MVP scope expansion.
- Destructive operations.
- Changes to approved functional requirements.

Document significant assumptions and technical decisions.

## 12. Current development milestone

Start with v0.1 — Foundation.

The initial release must focus on:

- Modular project foundation.
- Basic application state.
- Music theory utilities.
- Interactive SVG fretboard.
- Six strings and 24 frets plus open strings.
- Uniform and realistic fret spacing.
- Individual note selection.
- Dark responsive interface.
- Initial automated tests.

Do not implement the complete MVP in a single development
iteration.

## 13. Communication

Be concise, practical and transparent.

Do not request approval for every minor implementation detail.

Clearly distinguish between:

- Completed functionality.
- Tested functionality.
- Untested functionality.
- Known limitations.
- Proposed future improvements.

Never claim that tests passed unless they were actually run.