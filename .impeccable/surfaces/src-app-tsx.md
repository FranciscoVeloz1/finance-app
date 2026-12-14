---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/pages/HomePage/index.tsx","src/components/AppShell/index.tsx"]
---

# Surface brief: finance-app, all screens

## Scope and mode

Operate. Whole app: sign-in, home, periods list, period editor, categories, and the add-purchase dialog. Mobile first at 390px, checked at 1440px. This is a replacement visual world; product behavior, API contracts, and the PRD stay unchanged.

## Audience, task, constraints

One owner on a phone in short sessions. Jobs: see what remains in the current period, scan per-account tables like the monthly sheet, and log a purchase in a few taps with last-used account and category preselected. Period, account, and category stay native dropdowns, newest first. Interface copy is English; the owner's data stays Spanish. No unit or end-to-end tests. Touch targets at least 44px; status never by color alone.

## Chosen direction

The Monthly Statement (Mexican utility bills and card statements). Memorable moment: logging a purchase and watching the boxed remaining number change while the new row stays marked as new.

## Unresolved decisions

- Light theme only for now; dark is undecided.
- Per-account subtotals are not built and not promised.

## Direction contract

THESIS: Each period is a printed statement. The one number you came for sits in a heavy-ruled box; everything else is an itemized table beneath it. It refuses the cream-paper card stack with a serif figure and a navy button.

OWN-WORLD: Cool bond-paper ground #F3F4F0 with near-black ink #15171A and hard 1px ink rules; printed boxes with 1.5px ink borders and 2px corners. One solid statement band, deep green #0F4C47, with off-white small tracked caps. Pale role tints name what a number is: plan peach #F6D9B8, actual sky #CFE0F7, table headers sage #D8E8CB. Each account owns one saturated ribbon color on its name plate (rota: #1F5FBF, #7A3E9D, #8A5A00, #1F7A5C; brick is reserved for overspend and errors). Overspend is a diagonal hatch in brick #A32D1E plus the words "Overspent by". One sourced type family (Barlow Semi Condensed), tabular figures, labels in small tracked caps; the remaining amount is the only display-size figure anywhere. Controls are printed: filled green rectangles for primary, 1.5px ink outlines for secondary, white boxed inputs.

STORY: The owner opens the app, sees what remains in the box at once, scans identical per-account tables like the sheet, and logs a purchase from the bottom bar in a few taps. The new row stays marked until they leave the page.

FIRST VIEWPORT: At 390px: statement band at the top with the period name and its date range; below it a heavy-ruled box where WHAT REMAINS is the display-size number, with budget and expected as two ruled segments under it, expected tinted peach and remaining tinted sky; a notice strip for the allocation warning or overspend; then Debito and Credito as identical table modules, each with a ribbon name plate, a sage column header, and rows. A fixed bottom bar holds Periods, Categories, and Add purchase, the last as the primary action.

FORM: The Monthly Statement, candidate 5 of 7 on the ordered list (Metro wayfinding, the owner's sheet, passbook, till receipt, statement, cash envelopes, grid notebook). Seed key b5833a1d. Raises carried in: one type family (design annual), identical fixed modules (botanical folio), one ribbon per account (character catalog), one size ramp (star atlas), hatch plus words for overspend (exposure record), new-row mark (boarding pass).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
