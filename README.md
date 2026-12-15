# AutoAdvisor

[Try AutoAdvisor](https://danielhfayad.github.io/AutoAdvisor/) · [Roadmap](ROADMAP.md) · [Backlog](BACKLOG.md) · [Changelog](CHANGELOG.md)

AutoAdvisor helps shoppers find and compare used cars within their budget. Search 36 models, save favorites and compare two model years side by side.

**Built by Daniel Fayad** with JavaScript, HTML, CSS and JSON. Hosted on GitHub Pages.

## Try it

Open the [2021 Honda CR-V](https://danielhfayad.github.io/AutoAdvisor/#car/honda-cr-v-2021), expand the score breakdown and switch to 2017. See how the price, fuel economy and score change.

**This is a demo.** Prices, specifications and ratings are simulated. Listing links open Google searches.

## How it works

- **Search** checks every filter against the same model year. A cheaper 2021 car can’t make a 2024 car appear within budget. [Search code](search.js)
- **AutoAdvisor Score (AAS)** rates each model year out of 10 using reliability (35%), safety (20%), maintenance (20%), fuel economy (15%) and price (10%). [Scoring code](scoring.js)
- **Saved cars** and recent views stay in your browser. No account is required. [Feature code](features.js)

## Run locally

From the project folder, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/).
