# UI design — v1.0

Approved direction: horizontal workspace (Option A), dark charcoal with restrained orange accents, full-width fretboard, collapsible tabbed contextual panel. See [approved mockup](../assets/references/approved-mockup.png). Correct its duplicate fret numbers, inaccurate notes, excessive glow and ambiguous icons; add zoom/spacing controls; omit separate Practice navigation.

## Workspace order

1.  Keep the header pinned while the page scrolls. Include Guitar App, Key, Settings, Reset view, Hide controls and Fullscreen. Reserve the current header height when scrolling focused notes into view.
2.  Tonality Auto/Major/Minor, Scale dropdown, System dropdown, fret count/range.
3.  Colored independent pattern buttons, All/None, unselected notes Fade/Hide, unselected boundaries Show/Fade/Hide, boundary style Fill/Outline/Both/Off.
4.  Interactive six-string fretboard, high E on top, nut left.
5.  Labels Notes/Intervals/Both/Colors, spacing Uniform/Realistic, zoom, interval reference.
6.  Independent visibility checkboxes: Scale, Patterns, Triads, Chords, Custom.
7.  Collapsible contextual tabs: Triads, Chords, Custom Notes; legend.

## Interaction contracts

Traditional labels 1–5; CAGED C A G E D; 3NPS 1–7. Buttons indicate active state beyond color. Remember pattern selections per scale/system; changing key transposes without resetting. Disabled incompatible systems explain why; restore previous compatible configuration when returning to a scale. Auto tonality follows scale family (minor blues is minor); explicit tonality overrides harmony only.

Triad tab: Current key or Custom root, independent quality, independently selectable root/first/second inversions and string groups 123/234/345/456, All/None, Notes/Connected Shapes. Chord tab: current key/custom source, chord root and quality, Roman numeral suggestions, multiple voicings, shape and region filters, diagrams and optional fingering. Custom tab: visibility, color mode, key-change mode, Clear Added Notes, Restore Excluded Notes, Reset All Manual Changes. Switching tabs does not change musical state.

Tap hidden/empty/faded position to add; tap manual addition to remove; tap fully visible automatic note to exclude; tap excluded position to restore. Exclusion hides marker across layers while Custom is enabled; pattern contours remain unchanged. Disabling Custom bypasses both overrides without deleting them. Faded-note precedence is a clarified implementation choice to be tested.

## Visual composition

One marker per position. Fill and label follow selected interval reference (scale, triad or chord root); solid triad ring, dashed chord ring, small manual indicator; optional triad connections. Use distinct concentric rings when both active. Pattern fills behind strings/notes, outlines visible at overlaps. Legend explains active colors and symbols. Validate ring spacing and contrast with dense overlays.

## Defaults

Start with an empty fretboard and the contextual panel collapsed. Custom is on for immediate manual editing. Scale, Patterns, Triads and Chords are off. Show the pattern toolbar when Patterns is enabled. Hide the legend while the board is empty and all automatic layers are off.

Default to Dark, A, Auto, minor pentatonic, Traditional, only the first pattern selected, frets 0–15 visible (Full neck extends to 24), uniform spacing, interval labels and scale reference. Use both boundary styles, fade unselected notes to 15% and hide unselected boundaries (10% when faded). Manual key changes keep position. Appearance autosaves. Exact palette is provisional. All 12 interval colors are independent (enharmonic intervals share semitone color). Settings include fretboard, note/label, interval, pattern, triad/chord, custom and fade categories plus restore defaults.

## Responsive and accessibility

Desktop/large tablet full workspace; smaller tablet and mobile landscape compact controls; portrait horizontal fretboard scrolling. Keep a prominent editable Key selector in the header. Hide controls leaves Key at the top left and Show controls at the right, including in fullscreen. Show controls restores the workspace. Enabling a contextual layer opens its panel. Collapse closes it without changing selections. No hover-only functions; keyboard focus and accessible labels; avoid relying on color alone. Verify actual touch target size and readability on hardware. Mockup is not a pixel-exact specification.
