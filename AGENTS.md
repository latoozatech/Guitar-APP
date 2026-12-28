# Guitar App — Development Instructions

## 1. Project overview

This project is a tablet-first, offline-capable guitar
fretboard practice application.

The product requirements, architecture and visual design
have been established before development.

The objective is to implement the approved MVP incrementally
without introducing unnecessary complexity or scope changes.

## 2. Required project references

At the start of every development session, review these references
before implementing any feature. Read the session handoff first.

- HANDOFF.md
- docs/DEVELOPMENT-STATUS.md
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
6. Complete validation and obtain user approval before
   finalizing the milestone under section 10.
7. Wait for user approval before advancing to the next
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
- Preserve the initial planning baseline, all project history
  and all existing tags.
- Never delete or overwrite unrelated user changes.
- Never perform destructive Git operations, including force
  pushes, history rewrites, or moving or deleting existing tags.
- Never commit, tag or push unapproved changes.

User approval of a completed, validated milestone authorizes
the following steps for that milestone only.

1. Review the staged diff and commit only the approved changes
   with a descriptive message.
2. Create an annotated semantic version tag (`vMAJOR.MINOR.PATCH`)
   on that commit, for example `v0.6.0` for milestone v0.6.
3. Confirm the destination is the public GitHub repository
   `latoozatech/Guitar-APP`. Check that every outgoing commit is approved.
   Push the approved commit to the intended branch and push
   only the new version tag.
4. Verify the push succeeded by querying the remote directly.
   Confirm that the remote branch tip and the commit referenced
   by the remote tag both match the approved local commit.
5. Report the commit hash, version tag, remote branch and
   synchronization status. If a step fails or cannot be verified,
   report what succeeded and what remains pending. Never claim
   synchronization without verifying both remote references.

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

Use docs/DEVELOPMENT-STATUS.md to identify the active milestone
and remaining checks. Verify the recorded state against Git before
resuming work. Follow docs/ROADMAP.md for milestone exit criteria.

The completed v0.1 Foundation baseline includes:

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

## 14. Project continuity and session handoff

### Project continuity

Treat the repository and approved documentation as authoritative.
At every session start, review AGENTS.md, then HANDOFF.md,
docs/DEVELOPMENT-STATUS.md and docs/ROADMAP.md. Complete the review
required by section 2. Before modifying files, inspect Git status,
the current branch, the latest commit (HEAD), tags,
recent history, staged and unstaged diffs and untracked files. Compare
them with the handoff before editing. Preserve existing work and
distinguish it from new changes. If a record is missing or stale,
reconstruct only what the repository and available evidence support.
Flag uncertainty and follow section 2 for material conflicts.
Identify discrepancies between documentation and implementation.
Preserve approved requirements, architecture and product decisions.
Use existing evidence to avoid unnecessarily repeating completed work.

### Development discipline

Stay within approved scope. In addition to section 11, obtain approval
before significant scope changes, architectural changes, new paid
services or irreversible operations. Section 10's prohibitions still apply.
Keep solutions simple and prioritize functional milestones over cosmetic
refinements unless the user requests otherwise. Distinguish implemented,
partially implemented, tested, simulated and unverified functionality.
Support every completion claim with evidence.

### Progress tracking

Maintain docs/DEVELOPMENT-STATUS.md for milestone progress, completed
behavior, limitations, open decisions, verified results and remaining
release gates. Update it when those facts change. Link to the existing
requirements, design, architecture, roadmap and test plan instead of
copying them. Record approved decisions in the relevant source document
and dated test evidence in the test plan. Distinguish prior results,
current runs, failures and checks still pending.
Update progress after each meaningful milestone. Report which approved
requirements and acceptance criteria are satisfied and what remains.
Version numbers and task counts alone cannot establish readiness.
Assess prototype, MVP, beta and production readiness separately.
State the assumptions behind completion estimates. Record outstanding
tests, blockers, technical debt and unresolved decisions.

### Session handoff

Refresh HANDOFF.md at meaningful checkpoints and whenever work pauses,
without waiting for a request. Keep the snapshot concise and link to
existing documentation. Make recovery possible after unexpected session
termination, IDE closure, usage limits or a device switch. Flag any
local-only work that another device would need.

Record the date, current version, branch, latest commit, synchronization
status, uncommitted changes and affected paths, completed and unfinished
work, test results, blockers, pending approvals and the exact next action.
Include any running processes needed to resume. Never include secrets.

### Git and version control

Follow the established branching and versioning strategy and section 10.
Never discard uncommitted changes without authorization. Review the staged
changes before committing. Exclude credentials, secrets, temporary
attachments and unrelated generated files. Do not commit or push
unverified changes without explicit authorization. Report which changes
are local only, committed locally or pushed.

### Command approvals and security

Prefer workspace-local operations and existing approved development tools.
Group related operations when appropriate to reduce approval interruptions.
For commands requiring approval, explain their purpose and expected effects.
Preserve sandbox, permission and security safeguards. Never circumvent
approval requirements.

### Session completion

Before concluding a milestone, update the handoff and relevant development
documents. Summarize completed work, verification results and outstanding
issues. Identify the exact recommended next action. Wait for approval
before expanding the scope or moving to another milestone.

Before handing off, recheck Git status and documentation links. Identify
local-only work, report the last verified remote state and distinguish
deployment from source synchronization. Carry forward unresolved items
until verified or explicitly deferred. A handoff never grants approval
to change scope, advance milestones, commit, tag or push. Follow sections
7 and 10 and the user's current instructions.
