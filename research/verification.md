# Verification record — 2026-12-09

## Automated checks
- JavaScript syntax and static-asset checks passed.
- Structured data validation passed: source references/dates, all 10 commercial stages, financial-period sums, share reconciliation, debt bridge, CTIS status, finite model calculations.
- 11 model tests passed, including unit conversion, development costs at zero success probability, cash/no-cash dilution, delay, net debt/minority adjustments, cash-flow reconciliation, input rejection, scenarios, sensitivity, shrinking markets, fixed base year and integer share counts.

## Browser checks
- Opened all 10 desktop routes; no application console errors found. Browser-extension messages were excluded.
- Verified source dialog and original FDA URL, pipeline text search, Japan region filter, quarterly financial tab, source text search.
- Verified model scenario changes, dilution, invalid-input result hiding, sensitivity cell application, local save/reload, JSON export/import round-trip (FCF 123 restored after changing to 200), and cash-flow CSV download completion.
- Verified local checklist and note persistence after reload; test notes removed. Model restored and saved to base example.
- Inspected desktop screenshot (~1350px) and same-origin responsive iframe viewports at 390px and 768px. These are browser viewport checks, not physical-device tests.
- Checked all mobile routes for document overflow. Fixed two observed issues: grid minimum width expanding the overview table and non-wrapping emphasis in market briefing. Rechecked both; document scroll width equals client width. Wide tables retain their own horizontal scrolling.
- Verified mobile menu navigation and calculator layout, and tablet navigation/table layout.
- Temporary responsive harness removed before packaging.

## Limits retained in product
- Point-in-time manually verified evidence, no live market feed or automatic refresh.
- Actual monthly sales, private net prices and settlements remain unknown.
- Presets are transparent example assumptions, not company guidance or target prices.
- Only verified publication/deployment status will be reported as published.
