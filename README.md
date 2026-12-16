# AutoAdvisor

[Try AutoAdvisor](https://danielhfayad.github.io/AutoAdvisor/) · [Roadmap](ROADMAP.md) · [Backlog](BACKLOG.md) · [Changelog](CHANGELOG.md)

AutoAdvisor helps shoppers find and compare used cars within their budget. Search 105 models, save favorites and compare two model years side by side.

**Built by Daniel Fayad** with JavaScript, HTML, CSS and JSON. Hosted on GitHub Pages.

## Try it

Open the [2021 Honda CR-V](https://danielhfayad.github.io/AutoAdvisor/#car/honda-cr-v-2021), expand the score breakdown and switch to 2017. See how the price, fuel economy and score change.

**About the data** — The catalog covers 1,072 model years and 1,912 engine examples. Prices are estimates. AAS is an editorial assessment and the project has no verified repair histories. AI-generated illustrations represent one year per model. Listing links open Google searches. [Data sources and limitations](DATA-SOURCES.md)

## How it works

- **Search** checks every filter against the same model year. A cheaper 2021 car can’t make a 2024 car appear within budget. [Search code](search.js)
- **AutoAdvisor Score (AAS)** 2.0 combines editorial reviews, class-relative fuel economy and matching safety ratings when available. [Scoring design](AAS-PLAN.md) [Scoring code](scoring.js)
- **Ownership planner** estimates fuel, service and repair savings from your driving habits and selected engine. [Calculator](ownership.js)
- **Saved cars** and recent views stay in your browser. No account is required. [Feature code](features.js)

## Run locally

From the project folder, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). Run `node --test` to check the catalog, search, scoring and planner.
