# AutoAdvisor changelog

[Overview](README.md) · [Roadmap](ROADMAP.md) · [Backlog](BACKLOG.md)

## December 15, 2026 · Published to GitHub Pages

AA-125 · Made the 105-model catalog, editorial AAS 2.0 and ownership planner the default at the existing address. Preserved direct model-year links and the separate scoring demo. Editorial inputs remain estimates. All 27 tests passed. Chrome loaded 105 cards and images under /AutoAdvisor/ and verified the CR-V deep link, year switching, score breakdown, planner and Camry search. [GitHub Pages deployment](https://github.com/danielhfayad/AutoAdvisor/actions/runs/49682860679) succeeded for [2b3e564](https://github.com/danielhfayad/AutoAdvisor/commit/2b3e564c29662e47602db54c987513c3b6a45176). The same browser checks passed at the public address.

## December 15, 2026 · Local preview only

AA-112 · The 105-model preview now sorts by editorial AAS 2.0. Each model has a short review, category breakdown and class. Additional engines show separate scores. Missing or conflicting safety tests are excluded. The previous demo remains available with demo=1. No deployment.

All 27 Node tests passed, including coverage of 1,912 engine examples. Chrome checked 105 vehicle detail views, search, saved scores, quiz, year switching, planner, dark mode, mobile layout and comparison. Latest grades cluster in A and B. No verified reliability histories are loaded. Most editorial inputs are shared across years.

AA-111 · Local research only. Added a reviewed repair importer and isolated inspection counts for 324 model years across 72 models. Recalculated inspection rates and ran 24 passing Node tests, including synthetic carry-forward and rejection cases. No verified repair data, score changes or deployment.

AA-112 · Restored simple AAS v1 scores in the local preview. The gauge, vehicle details and comparison show demo labels. A sourced reliability record can carry forward within one model, with its year and source shown. No verified histories are loaded. All 22 Node tests passed, including a synthetic history test. Chrome checked 1,072 demo results and mobile Camry year changes, score details and truck comparison. No deployment.

AA-111 · Removed the complaint counter and component list. One small bullet shows recall campaigns for the selected year. Counts cover matched variants. The VIN lookup remains under sources. All 21 Node tests passed. Chrome checked every available Accord year at mobile width. Local preview only.

AA-111 and AA-106 · Added year-specific NHTSA complaints, component counts and recall campaigns. The planner now estimates monthly, annual and multi-year budgets using engine MPG and editable costs. All 21 Node tests passed. Chrome checked 105 vehicle views, Accord year and engine changes, repair savings, invalid years, reset and mobile width. Five model years had no matching reports. Maintenance uses a broad benchmark. Reliability grades remain pending. No deployment.

AA-124 and AA-111 · Added 1,072 model years and 1,912 engine examples across 105 models. The preview now uses documented years in search, comparison and the vehicle selector. Source links are collapsed and mileage has no country prefix. Annual driving changes the class lifespan illustration and scheduled maintenance budget. These examples do not affect AAS.

All 19 tests passed. Chrome opened all 105 vehicles, changed years, checked the 2017–2018 Accord V6 transition, transparent source links in dark mode, ownership calculations, quiz, search, comparison and mobile width. Some years and trims lack records. Prices remain simulated. Individual reliability, longevity and maintenance estimates remain unverified. No deployment.

AA-111 · Removed country labels from MPG on cards and comparisons. Source links remain in details. Chrome checked all 105 labels and the comparison view. All 17 tests passed. The 19 converted Canadian records remain because the US download returned HTTP 503. No deployment.

AA-110 · Updated the interactive demo to say “100+ models” on the homepage. Chrome confirmed both expanded previews show 100+ and list 105 results. The default catalog still shows 36. Local only.

AA-108, AA-110 and AA-122 · Added 30 illustrated 2025 models for 105 total. The expanded preview now says “100+ models”. Updated the image inventory. Illustrations still need accuracy and rights review.

AA-111 and AA-112 · Added [fuel and safety sources](DATA-SOURCES.md). The preview uses one year per model and shows AAS pending. The separate demo retains simulated grades and years. Fuel records cover 86 US and 19 Canadian configurations. 88 models have NHTSA overall ratings. Prices remain estimates. Reliability and maintenance are missing.

All 17 tests passed. Chrome checked 105 images, year captions, safety link counts, score information, quiz, search, filters, comparison, 375-pixel width, the demo and the default 36-model view. No public deployment.

AA-108 and AA-122 · Replaced the original 36 photos with generated studio illustrations in the local preview. About and vehicle details explain the images. Each model uses one representative year. [Generation prompts](STUDIO-PROMPTS.md) and [image inventory](IMAGE-RIGHTS.csv) record the sources. Accuracy and commercial rights still need review. No public deployment.

All 15 tests passed. Reviewed the gallery and opened all 75 vehicles in Chrome to check image decoding and captions. Checked the 36-model default, expanded catalog, new model filter, search, comparison and mobile width.

AA-112 · Investigated the 39 new grades. Shared demo inputs account for 75% of each score. Found 30 Fs and 9 Ds including plus and minus grades. No scoring changes.

AA-123 · Fixed a startup error that left the preview empty when the About image note was missing. Reproduced the error in Chrome and verified 75 cards after the fix. Checked the 36-car default, About, all 39 new images, search, comparison and mobile layout. All 14 automated tests passed. Older cached scripts may need a refresh. No public deployment.

AA-108, AA-110 and AA-122 · Expanded the optional catalog from 46 to 75 with 29 more 2025 models. Moved image disclosures from home cards to About and details. Added a local image rights checklist. The original 36 image licenses remain undocumented. The 39 preview models share placeholder safety, maintenance and reliability inputs.

All 14 tests passed. Chrome opened each of the 39 illustrations, checked the About disclosure and home cards, searched for a Tacoma, compared it with an F-150 and checked a 375-pixel layout. No public deployment.

### Earlier 10-model pilot

AA-108 and AA-110 add ten 2025 models with labeled AI studio renders to an optional pilot. The public catalog stays at 36 models. Manufacturer photo permissions and accurate trim data remain outstanding.

All 13 tests passed. Chrome loaded the original 36 and the expanded 46, opened all ten new images, matched a Tacoma search and compared it with the F-150. Page width was checked at 375 pixels.

## December 14, 2026

[Live website](https://danielhfayad.github.io/AutoAdvisor/) · [Code changes](https://github.com/danielhfayad/AutoAdvisor/commit/8a23c55b243a09107e589d6beb53287c64291657) · [GitHub Pages deployment](https://github.com/danielhfayad/AutoAdvisor/actions/runs/49428002115)

### Added

- Search suggestions, saved cars, recent views and shareable vehicle links.
- Side-by-side comparisons and a breakdown of each AutoAdvisor Score.
- Dark mode, an interactive logo and a matching browser tab icon.

### Fixed

- Budget filters could match the wrong model year.
- Vehicle details could open halfway down or scroll the page behind them.

### Tested

All 11 local search and scoring tests passed. Chrome checks covered desktop and phone layouts. After deployment, the live site loaded all 36 models and displayed the correct year, image and score breakdown for the 2021 Honda CR-V.

### Reverted before release

A trial with three model years lacked verified pricing, reliability and maintenance data. The live demo keeps the original five-factor score and labels its inputs as estimates.
