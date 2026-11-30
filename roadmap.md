# Phase 3
- [x] Plan uploads go to the existing plans storage under unit-plans/{project}/{unit}.png; unused storage rules removed
- [x] Arabic/English: dictionary, data-label and feature translators, language switch, per-language meta, English project fields synced from the sheet
- [x] Speed changes: server-rendered units and projects, lighter first load, lazy details sheet and plan viewer, sized plan images
- [ ] Browser check of English at 390px and 1280px (toolbar, cards, table, details sheet, plan viewer, contact bar, footer)
- [ ] Signed-in check: upload a test plan for unit A02 of project 22, confirm it shows, restore the unit and delete the test file; run the bulk review with two PDFs
- [ ] "After" speed measurement on a simulated slow phone and the before/after table (before: / LCP 4.84s CLS 0.227 TBT 920ms JS 228kB; /projects/oluo-22 LCP 5.4s CLS 0.124 TBT 1012ms JS 271kB first card 6.19s; ?unit=A10 LCP 9.25s CLS 0.484 TBT 1713ms JS 271kB first card 6.87s)
