# AutoAdvisor changelog

[Overview](README.md) · [Roadmap](ROADMAP.md) · [Backlog](BACKLOG.md)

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
