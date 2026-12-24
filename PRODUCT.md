# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person, the owner, tracking a personal budget. They open the app on a phone in short sessions: at a store or at a table, to log a purchase or to check what remains before spending. They sign in with an existing account created by an administrator; there is no signup. They read the interface in English and keep their own data in Spanish.

## Product Purpose

Replace the owner's hand-built monthly spreadsheet ("Finanzas2026", one tab per month) with a phone-first ledger. Success: the owner sees what remains in the current period at a glance and logs a purchase in a few taps, with the remaining amount updating the moment the purchase is saved.

## Positioning

The spreadsheet the owner already trusts, rebuilt for a phone: per-account sections inside a budget period, with "what remains" recomputed on every save instead of depending on formulas kept alive by hand.

## Operating Context

- The owner works in budget periods with a name, a start and an end (for example 14 Dec to 21 Dec, or 25 Dec to 25 Jan). One open period is the current one. A period archives itself when it ends and becomes read-only.
- Each period has accounts (for example Debito and Credito), each with a balance. The account limit is the sum of the limits on the categories assigned to that account.
- The owner keeps a personal category catalog (for example Mandado, Servicios mensuales). Each account is assigned its own subset of those categories, each with its own limit.
- A purchase belongs to one account and one category assigned to that account, and may carry a comment.
- The spreadsheet shows a summary block (expected spending, real spending, savings) and one table per account with item, cost, and observations, in color-coded sections. Expected spending is the sum of the account limits. Home shows what remains (budget minus spent), total spent, and expected minus spent. Inside each account, purchases are grouped by category, and each category header shows that category’s limit, spent, and limit minus spent.
- Amounts have exactly two decimals. Overspending shows as a negative remaining amount.
- The app talks to `personal-api`, which lives in its own repository.

## Capabilities and Constraints

- Sign in with an existing account; sessions survive a reload in the same tab.
- Periods: create, edit, delete while open; archived periods reject every change.
- Expected spending is the sum of the period’s account limits. "What remains" is the budget minus all purchases in the period. Home also shows total spent and expected minus spent.
- Accounts may add up to more than the budget; the product warns and still saves.
- Categories are unique per owner and cannot be deleted while purchases or templates use them.
- Creating or editing an account assigns catalog categories and a limit for each. A category cannot leave an account while that account still has purchases in it.
- Purchase templates are reusable names tied to a category. Assigning a category can copy those templates onto the account as 0.00 purchases.
- Period, account, and category are chosen from dropdowns listing the owner's own records, newest first. The owner is never selectable.
- No unit tests and no end-to-end tests; the product owner forbids them.
- Interface copy is in English; the owner's data stays in Spanish.
- Mobile first.
- Undecided: dark theme, a Spanish interface, per-account totals, and modeling the sheet's salary and savings-fund lines. None of these exist today.

## Brand Commitments

- It should feel like the owner's spreadsheet: one section per account, stacked one under the other, with item and cost columns and color-coded roles.
- Interface copy stays in English; Spanish appears only in the owner's data.

## Evidence on Hand

- A screenshot of the "Finanzas2026" sheet, provided by the owner in chat and stored at `/home/francisco/.cursor/projects/home-francisco-repos-cv-workspace/assets/image-a926ac06-860b-457a-8808-4e51183b4625.png`.
- Real data in the owner's local instance (accounts, categories, purchases). There are no customers, testimonials, benchmarks, or pricing, and none may be invented.

## Product Principles

1. What remains comes first: the number the owner opens the app to see is never buried.
2. Logging is a few taps; defaults carry the repeated choices.
3. Familiar like the sheet: sections by account, item and cost columns, roles told apart by label as well as color.
4. Honest money: exact decimals, overspending named in words, nothing hidden.
5. The tool disappears into the task.

## Accessibility & Inclusion

Touch targets of at least 44px. Status is never carried by color alone. Native, keyboard-usable form controls. Reduced motion is respected.
