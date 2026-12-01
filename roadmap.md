# Phase 3
- [x] Plan uploads go to the existing plans storage under unit-plans/{project}/{unit}.png; unused storage rules removed
- [x] Arabic/English: dictionary, data-label and feature translators, language switch, per-language meta, English project fields synced from the sheet
- [x] Speed changes: server-rendered units and projects, lighter first load, lazy details sheet and plan viewer, sized plan images
- [x] English checked at 390px and 1280px; language switch added inside the open unit panel
- [x] Signed-in upload test for unit A02 of project 22 (uploaded, shown publicly, unit restored, test file deleted) and bulk review with two PDFs ("m2" no longer read as a unit label)
- [x] Speed measured before/after on a simulated slow phone (median of 3): / LCP 4.60s→1.77s, CLS 0.227→0.014; /projects/oluo-22 LCP 5.55s→2.67s, first card 5.87s→1.53s, JS 271kB→186kB; ?unit=A10 LCP 8.30s→2.74s, CLS 0.475→0.099

# Phase 3 follow-up
- [x] Hero stat cards removed; first chip renamed to "جميع الوحدات" / "All units", empty status chips hidden
- [x] WhatsApp buttons use the shared helper: unified contacts default to 920022287; sales contacts use their own international mobile numbers

# Contact and price corrections
- [x] Official unified number corrected to 920022287 for display, calls and default WhatsApp
- [x] Sales WhatsApp destinations restored with tested local-mobile conversion
- [x] Public price cells and minimum-price parsing use Western thousands separators without changing stored data
- [x] Verified 67 tests, preview build and real desktop/mobile contact links, table/card prices and open-unit details
