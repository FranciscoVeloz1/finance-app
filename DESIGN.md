---
name: Finance App
description: The Monthly Statement. A printed utility-bill sheet where one boxed number says what remains and itemized per-account tables sit beneath it.
colors:
  bond-paper: "#f3f4f0"
  box-white: "#ffffff"
  ink: "#15171a"
  ink-2: "#3a3f45"
  ink-3: "#565c63"
  rule-soft: "#c9ccc4"
  statement-band: "#0f4c47"
  statement-band-deep: "#0b3b37"
  band-ink: "#f3f4f0"
  plan-peach: "#f6d9b8"
  actual-sky: "#cfe0f7"
  head-sage: "#d8e8cb"
  notice-amber: "#fbebc5"
  alert-brick: "#a32d1e"
  ribbon-blue: "#1f5fbf"
  ribbon-violet: "#7a3e9d"
  ribbon-ochre: "#8a5a00"
  ribbon-green: "#1f7a5c"
typography:
  display:
    fontFamily: "Barlow Semi Condensed, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "4rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Barlow Semi Condensed, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.15
  strong:
    fontFamily: "Barlow Semi Condensed, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.15
  body:
    fontFamily: "Barlow Semi Condensed, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.4
  caption:
    fontFamily: "Barlow Semi Condensed, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
  label:
    fontFamily: "Barlow Semi Condensed, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.12em"
rounded:
  box: "2px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.5rem"
  xxl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.statement-band}"
    textColor: "{colors.band-ink}"
    rounded: "{rounded.box}"
    padding: "0 1rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.statement-band-deep}"
  button-secondary:
    backgroundColor: "{colors.box-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.box}"
    padding: "0 1rem"
    height: "3rem"
  button-secondary-hover:
    backgroundColor: "{colors.head-sage}"
  button-danger:
    backgroundColor: "{colors.box-white}"
    textColor: "{colors.alert-brick}"
    rounded: "{rounded.box}"
    height: "3rem"
  button-danger-hover:
    backgroundColor: "{colors.alert-brick}"
    textColor: "{colors.box-white}"
  account-plate:
    backgroundColor: "{colors.ribbon-blue}"
    textColor: "{colors.box-white}"
    typography: "{typography.strong}"
    padding: "0.5rem 1rem"
    height: "2.75rem"
  remaining-figure:
    backgroundColor: "{colors.actual-sky}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
    rounded: "{rounded.box}"
  expected-segment:
    backgroundColor: "{colors.plan-peach}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
  table-head:
    backgroundColor: "{colors.head-sage}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "0.25rem 1rem"
  tag-new:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bond-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.box}"
    height: "1.5rem"
  tag-current:
    backgroundColor: "{colors.statement-band}"
    textColor: "{colors.band-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.box}"
  notice-label:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bond-paper}"
    typography: "{typography.label}"
    padding: "0.5rem 0.75rem"
  notice-text:
    backgroundColor: "{colors.notice-amber}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
  input:
    backgroundColor: "{colors.box-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.box}"
    padding: "0 0.75rem"
    height: "3rem"
  nav-link-active:
    backgroundColor: "{colors.head-sage}"
    textColor: "{colors.ink}"
    rounded: "{rounded.box}"
    height: "2.75rem"
---

# Design System: Finance App

## Overview

**Creative North Star: "The Monthly Statement"**

Each period is a printed statement, like a Mexican utility bill or card statement. One number, what remains, sits in a heavy-ruled box. Everything else is an itemized table beneath it. Cool bond paper, near-black ink, hard rules, and pale tints that say what a number is.

Density is working-sheet: one owner, a phone, short sessions. Boxes are printed, not floating. There is one type family, one size ramp, and one solid band of color per screen. The system carries no illustration and no decorative gradient. Light theme only; dark is undecided.

**Key Characteristics:**
- Ink rules (1.5px, 2px for the boxed figure and bottom bar) do the structural work that shadows do elsewhere.
- Color is role, not decoration: peach = expected, sky = actual, sage = table header, deep teal = chrome.
- Each account owns one saturated ribbon on its name plate.
- Overspend is hatch plus words, never color alone.
- Mobile first at 390px, centered 44rem measure on wide screens.

## Colors

A restrained printed palette: neutral paper and ink, one deep teal band, three pale role tints, four ribbon accents, and one alarm brick.

### Primary
- **Statement Band Teal** (#0f4c47): The one solid chrome band (top bar, dialog header), the primary button, the Current tag, focus outline, caret, selection and accent-color. Pressed or hover state is Deep Band Teal (#0b3b37). Text on it is Band Ink (#f3f4f0).

### Secondary (role tints)
- **Plan Peach** (#f6d9b8): The expected/budgeted figure segment.
- **Actual Sky** (#cfe0f7): The actual/remaining figure box and the remaining cell of a period row.
- **Head Sage** (#d8e8cb): Table headers, panel titles, active nav link, open tag, hover on list rows and secondary buttons.
- **Notice Amber** (#fbebc5): Body of a plain warning notice.

### Tertiary (account ribbons)
Assigned by account index, in order, on the AccountPlate. White text on each.
- **Ribbon Blue** (#1f5fbf), **Ribbon Violet** (#7a3e9d), **Ribbon Ochre** (#8a5a00), **Ribbon Green** (#1f7a5c).

### Neutral
- **Bond Paper** (#f3f4f0): Page ground.
- **Box White** (#ffffff): Every printed box, input, and table body.
- **Ink** (#15171a): Text and all structural rules.
- **Ink 2** (#3a3f45) and **Ink 3** (#565c63): Secondary text and meta. **Soft Rule** (#c9ccc4): hairlines between table rows.
- **Brick** (#a32d1e): Overspend and errors only; see rules.

### Named Rules
**The Role Tint Rule.** A tint names what a number is: peach is expected, sky is actual, sage is a header. A tint is never used as ornament or to mark newness.
**The Brick Reserve Rule.** Brick (#a32d1e) appears only for overspend, destructive actions, and error states. It is never an account ribbon.
**The Hatch Plus Words Rule.** Overspend is a 135deg brick hatch (22% alpha, 5px stripes) together with the words "Overspent by"; status is never color alone.

## Typography

**Font:** Barlow Semi Condensed (400, 500, 600, 700 via @fontsource), falling back to system-ui. Tabular figures are on globally.

**Character:** Condensed, plain, and sheet-like. One family keeps the page reading as a form.

### Hierarchy
- **Display** (700, 4rem, line-height 1, -0.01em; 3rem for long values): The remaining amount only. The `--text-display` token (3.5rem) is declared but the build uses the 4rem and 3rem literals.
- **Title** (700, 1.5rem, 1.15): Page and period titles, segment values, overspend line.
- **Strong** (600-700, 1.25rem): Account names, list item names, cost cells, brand.
- **Body** (400, 1.0625rem, 1.4): Default text.
- **Caption** (500, 0.875rem): Meta, comments, ranges, notice text.
- **Label** (700, 0.75rem, 0.12em tracking, uppercase): Table heads, segment legends, tags, field labels (0.1em).

### Named Rules
**The One Display Figure Rule.** The remaining amount is the only display-size figure anywhere. Every other number is Strong or smaller.

## Layout

Single column, centered at a 44rem measure, 1rem side padding, 1.5rem vertical padding. Sections stack with 1.5rem gaps; modules inside a group use 1.5rem, tighter groups use 0.75rem. Spacing scale: 0.25, 0.5, 0.75, 1, 1.5, 2rem. Controls are 3rem tall, touch targets 2.75rem minimum.

On mobile a fixed bottom bar (4rem, 2px ink top rule) holds Periods, Categories, and Add purchase (primary, 1.5fr). From 48rem it becomes a static top bar under the band with a bottom rule and the add action right-aligned. The category column in tables appears from 30rem; below that the category moves into the item meta line.

## Elevation & Depth

Flat. There are no shadows. Depth is conveyed by ink rules, tint changes, and stacking order: fixed bar and sticky dialog header sit above content on a 2px ink rule. The dialog backdrop is ink at 55%. The one inset shadow in the build is a 2px ink rule pair on the new row, used as a rule and not as depth.

### Named Rules
**The Rules Not Shadows Rule.** Separation comes from 1.5px ink borders and 1px soft rules. Do not add drop shadows.

## Shapes

Printed rectangles. Corner radius is 2px everywhere (boxes, inputs, buttons, tags). The remaining box and bottom bar use a 2px border; everything else 1.5px. Tables are collapsed with soft hairlines. Empty states use a 1.5px dashed ink-3 border. The mobile dialog rounds only its top corners and docks to the bottom edge. Selects use a custom ink chevron.

## Components

### Buttons
- **Shape:** 2px corners, 1.5px ink border, 3rem tall, weight 700, 1px press-down on active.
- **Primary:** filled Statement Band Teal, Band Ink text; hover Deep Band Teal.
- **Secondary:** white with ink outline; hover Head Sage.
- **Danger:** white with brick outline and text; hover fills brick.
- **Text:** transparent, underlined, 2.75rem tall; hover Head Sage. Disabled is 55% opacity.

### Remaining Box
Heavy 2px ink box, sky figure area with small caps legend and right-aligned display figure, then two ruled segments (budget on white, expected on peach). Overspent state replaces the figure with a brick title-size "Overspent by" amount on the brick hatch.

### Account Plate and Purchase Tables
Each account is an identical module: 1.5px ink box, ribbon-colored plate with white name, sage header row of small caps, white rows with soft hairlines, cost right-aligned in Strong.

### New Row Mark
The newest row gets 2px ink rules above and below plus an ink "New" tag (ink fill, paper text), and a 260ms slide-in. Never a role tint.

### Notice
A two-part strip: an ink label cell with small caps, then a text cell. Amber for warnings, brick label and hatch for overspend, brick border for errors, teal label on sage for success.

### Tags
Small caps, 1.5rem tall, 1.5px ink border: Current (teal), Open (sage), Closed (paper, ink-2), New (ink).

### Panel and Period List Item
Panel is a white box with a sage title bar. Period list item is a white ruled box with name, date range, and a two-cell figure row (remaining on sky or hatch); hover tints sage.

### Inputs / Fields
White, 1.5px ink border, 3rem tall, 2px corners; label above in small caps. Focus is a 3px teal outline with 2px offset. Invalid is a brick border with a 1px inset brick ring and a brick error line. Disabled is paper ground with ink-3 text.

### Navigation and Dialog
Bottom bar links are ink-2 text with transparent borders; active gets sage fill, ink border, weight 700. The Add Purchase dialog is a bottom sheet (32rem max) with a teal band header, outlined close button, and form body.

## Do's and Don'ts

### Do:
- **Do** separate regions with ink rules (1.5px, 2px for the remaining box and bottom bar).
- **Do** use the role tints by meaning: peach expected, sky actual, sage headers.
- **Do** pair every overspend state with the hatch and the words "Overspent by".
- **Do** keep touch targets at least 2.75rem and controls at 3rem.
- **Do** give each account one ribbon from the four-color rota and keep account modules identical.

### Don't:
- **Don't** introduce a second type family or a second display-size figure.
- **Don't** use brick for anything but overspend, destructive actions, and errors.
- **Don't** mark newness with a color tint; use ink rules plus the ink New tag.
- **Don't** add drop shadows or radii above 2px.
- **Don't** rely on color alone for status.
