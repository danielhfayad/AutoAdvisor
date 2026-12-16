# Vehicle sources · December 15, 2026

[AutoAdvisor](https://danielhfayad.github.io/AutoAdvisor/) · [Source records](data/evidence.json) · [Demo mode](https://danielhfayad.github.io/AutoAdvisor/?demo=1)

## Year and engine coverage · AA-124

[Year records](data/years.json) replace the single-year fuel examples in the app. Each row stores engine, configuration, transmission, city MPG, highway MPG and source. The first example supplies card and comparison MPG. No safety rating transfers across model years.

Rebuild with `python3 scripts/build_years.py vehicles.csv ca.csv ca26.csv`. Use the [archived fuel file](https://github.com/WaryaWayne/north-america-cars-dataset/blob/master/vehicles.csv) and the [2025](https://open.canada.ca/data/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64/resource/d589f2bc-9a85-4f65-be2f-20f17debfcb1) and [2026](https://open.canada.ca/data/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64/resource/9df1b18d-d036-4783-a61c-99f1f75b3ac5) fuel consumption CSVs. Numerical IDs identify EPA records. Year strings identify converted NRCan records. Two 2026 examples come from [Nissan](https://usa.nissannews.com/en-US/releases/2026-nissan-altima-press-kit) and [Kia K5 specs](https://www.edmunds.com/kia/k5/2026/st-402073296/features-specs/). See [Honda's 2018 Accord overview](https://hondanews.com/en-US/releases/2018-honda-accord-press-kit-overview).

Coverage is 2015–2026 where matched. The importer groups examples by displacement, cylinder count and hybrid designation. It does not cover every trim or powertrain. Toyota 86 years appear under GR86 with the original configuration name. Missing years can reflect production gaps or incomplete data. Check records against factory specifications before publishing.

The planner shows the [DOE class median years, table I.1.1](https://www.energy.gov/sites/default/files/2022-10/VTO_2021_APR_ANALYSIS_REPORT_FINAL_compliant.pdf#page=24) and starts with the [2021 conventional-engine scheduled maintenance rate](https://www.energy.gov/cmei/vehicles/articles/fotw-1190-june-14-2021-battery-electric-vehicles-have-lower-scheduled). They are planning scenarios, excluded from grading.

## Original single-year snapshot

105 models have one fuel record each in this earlier index. 88 have at least one NHTSA overall rating. No model has enough verified inputs for a full AAS. Prices are illustrative. Reliability and maintenance data are missing.

## What the records cover

- 86 US records use city08 and highway08 from an [archived FuelEconomy.gov file](https://github.com/WaryaWayne/north-america-cars-dataset/blob/master/vehicles.csv). The [primary site](https://www.fueleconomy.gov/feg/download.shtml) was down during collection. Recheck each ID against the current file before release.
- 19 Canadian records use [Natural Resources Canada fuel consumption ratings](https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64), model year 2025. Divide 235.214583 by each L/100 km value and round to the nearest US MPG. Canadian trims and testing can differ. The MPG filter uses the arithmetic mean of city and highway.
- 157 [NHTSA](https://www.nhtsa.gov/nhtsa-datasets-and-apis) overall ratings cover individual vehicles. The links give their IDs and tested configurations. Missing means no numeric overall rating was matched in this snapshot. Never transfer ratings across years or average them across configurations.

## Before assigning a grade

Match market, year, trim and drivetrain across sources. Document reliability observations and average maintenance costs with sample size and period. Verify current prices against comparable local listings. Review coverage and scoring rules before publishing. The separate demo still uses placeholders and simulated years.

## Model index

| Model year | Fuel record | City / highway MPG | NHTSA vehicle IDs |
| --- | --- | --- | --- |
| 2023 Acura Integra | [EPA 45337](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=45337) · Integra · 1.5 L · Automatic (AV-S7) | 30 / 37 | [17140](https://api.nhtsa.gov/SafetyRatings/VehicleId/17140) |
| 2025 Acura MDX | [EPA 48070](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48070) · MDX AWD · 3.5 L · Automatic (S10) | 19 / 25 | [20068](https://api.nhtsa.gov/SafetyRatings/VehicleId/20068) |
| 2021 Acura RDX | [EPA 42798](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=42798) · RDX FWD · 2.0 L · Automatic (S10) | 22 / 28 | [15144](https://api.nhtsa.gov/SafetyRatings/VehicleId/15144), [15142](https://api.nhtsa.gov/SafetyRatings/VehicleId/15142) |
| 2021 Acura TLX | [EPA 43236](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43236) · TLX AWD · 2.0 L · Automatic (S10) | 21 / 29 | [15740](https://api.nhtsa.gov/SafetyRatings/VehicleId/15740), [15737](https://api.nhtsa.gov/SafetyRatings/VehicleId/15737) |
| 2025 Audi A3 | [EPA 47969](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47969) · A3 quattro · 2.0 L · Automatic (AM-S7) | 24 / 34 | Missing |
| 2025 Audi Q5 | [EPA 48076](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48076) · Q5 quattro · 2.0 L · Automatic (AM-S7) | 23 / 29 | [20611](https://api.nhtsa.gov/SafetyRatings/VehicleId/20611) |
| 2025 Audi Q7 | [EPA 47804](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47804) · Q7 · 2.0 L · Automatic (S8) | 20 / 26 | [20059](https://api.nhtsa.gov/SafetyRatings/VehicleId/20059) |
| 2025 BMW 330i | [EPA 48163](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48163) · 330i Sedan · 2.0 L · Automatic (S8) | 28 / 35 | Missing |
| 2025 BMW X3 | [EPA 48077](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48077) · X3 xDrive30i · 2.0 L · Automatic (S8) | 27 / 33 | [20809](https://api.nhtsa.gov/SafetyRatings/VehicleId/20809) |
| 2025 BMW X5 | [EPA 47743](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47743) · X5 xDrive40i · 3.0 L · Automatic (S8) | 23 / 27 | [20089](https://api.nhtsa.gov/SafetyRatings/VehicleId/20089) |
| 2025 Chevrolet Colorado | NRCan · Colorado 4WD · 2.7 L · A8 | 17 / 21 | [20501](https://api.nhtsa.gov/SafetyRatings/VehicleId/20501), [20500](https://api.nhtsa.gov/SafetyRatings/VehicleId/20500) |
| 2025 Chevrolet Corvette | [EPA 48477](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48477) · Corvette · 6.2 L · Automatic (S8) | 16 / 25 | Missing |
| 2021 Chevrolet Equinox | [EPA 43200](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43200) · Equinox FWD · 1.5 L · Automatic 6-spd | 26 / 31 | [15338](https://api.nhtsa.gov/SafetyRatings/VehicleId/15338), [15298](https://api.nhtsa.gov/SafetyRatings/VehicleId/15298) |
| 2021 Chevrolet Malibu | [EPA 42822](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=42822) · Malibu · 1.5 L · Automatic (variable gear ratios) | 29 / 36 | [15292](https://api.nhtsa.gov/SafetyRatings/VehicleId/15292) |
| 2021 Chevrolet Silverado | [EPA 43098](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43098) · Silverado 4WD · 5.3 L · Automatic 6-spd | 14 / 18 | [15363](https://api.nhtsa.gov/SafetyRatings/VehicleId/15363), [15361](https://api.nhtsa.gov/SafetyRatings/VehicleId/15361), [15359](https://api.nhtsa.gov/SafetyRatings/VehicleId/15359), [15333](https://api.nhtsa.gov/SafetyRatings/VehicleId/15333), [15331](https://api.nhtsa.gov/SafetyRatings/VehicleId/15331), [15329](https://api.nhtsa.gov/SafetyRatings/VehicleId/15329) |
| 2025 Chevrolet Suburban | [EPA 48633](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48633) · Suburban 4WD · 5.3 L · Automatic 10-spd | 14 / 19 | [20440](https://api.nhtsa.gov/SafetyRatings/VehicleId/20440), [20439](https://api.nhtsa.gov/SafetyRatings/VehicleId/20439) |
| 2025 Chevrolet Tahoe | [EPA 48623](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48623) · Tahoe 2WD · 5.3 L · Automatic 10-spd | 15 / 20 | [20434](https://api.nhtsa.gov/SafetyRatings/VehicleId/20434), [20433](https://api.nhtsa.gov/SafetyRatings/VehicleId/20433) |
| 2025 Chevrolet Traverse | [EPA 48110](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48110) · Traverse FWD · 2.5 L · Automatic 8-spd | 20 / 27 | [20418](https://api.nhtsa.gov/SafetyRatings/VehicleId/20418), [20417](https://api.nhtsa.gov/SafetyRatings/VehicleId/20417) |
| 2025 Chevrolet Trax | [EPA 47721](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47721) · Trax · 1.2 L · Automatic 6-spd | 28 / 32 | [20410](https://api.nhtsa.gov/SafetyRatings/VehicleId/20410) |
| 2025 Ford Bronco | NRCan · Bronco 4WD · 2.3 L · AS10 | 18 / 22 | Missing |
| 2021 Ford Escape | [EPA 43645](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43645) · Escape FWD · 1.5 L · Automatic 8-spd | 28 / 34 | [15420](https://api.nhtsa.gov/SafetyRatings/VehicleId/15420), [15375](https://api.nhtsa.gov/SafetyRatings/VehicleId/15375) |
| 2025 Ford Expedition | NRCan · Expedition 4WD · 3.5 L · AS10 | 15 / 22 | [20306](https://api.nhtsa.gov/SafetyRatings/VehicleId/20306), [20305](https://api.nhtsa.gov/SafetyRatings/VehicleId/20305) |
| 2025 Ford Explorer | [EPA 48283](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48283) · Explorer RWD · 2.3 L · Automatic 10-spd | 20 / 29 | [20049](https://api.nhtsa.gov/SafetyRatings/VehicleId/20049), [20048](https://api.nhtsa.gov/SafetyRatings/VehicleId/20048) |
| 2021 Ford F-150 | [EPA 43464](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43464) · F150 Pickup 4WD · 2.7 L · Automatic (S10) | 19 / 24 | [15428](https://api.nhtsa.gov/SafetyRatings/VehicleId/15428), [15384](https://api.nhtsa.gov/SafetyRatings/VehicleId/15384) |
| 2025 Ford Maverick | NRCan · Maverick Hybrid · 2.5 L · AV | 42 / 35 | [20338](https://api.nhtsa.gov/SafetyRatings/VehicleId/20338), [20337](https://api.nhtsa.gov/SafetyRatings/VehicleId/20337) |
| 2020 Ford Mustang | [EPA 41952](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=41952) · Mustang · 2.3 L · Automatic (S10) | 21 / 32 | [14883](https://api.nhtsa.gov/SafetyRatings/VehicleId/14883) |
| 2025 Ford Ranger | NRCan · Ranger 4WD · 2.3 L · AS10 | 19 / 26 | [20344](https://api.nhtsa.gov/SafetyRatings/VehicleId/20344), [20343](https://api.nhtsa.gov/SafetyRatings/VehicleId/20343) |
| 2025 GMC Sierra 1500 | [EPA 48235](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48235) · Sierra 4WD · 5.3 L · Automatic 10-spd | 15 / 19 | [20529](https://api.nhtsa.gov/SafetyRatings/VehicleId/20529), [20528](https://api.nhtsa.gov/SafetyRatings/VehicleId/20528), [20525](https://api.nhtsa.gov/SafetyRatings/VehicleId/20525), [20524](https://api.nhtsa.gov/SafetyRatings/VehicleId/20524), [20521](https://api.nhtsa.gov/SafetyRatings/VehicleId/20521), [20520](https://api.nhtsa.gov/SafetyRatings/VehicleId/20520) |
| 2021 Honda Accord | [EPA 43361](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43361) · Accord · 1.5 L · Automatic (variable gear ratios) | 30 / 38 | [15895](https://api.nhtsa.gov/SafetyRatings/VehicleId/15895) |
| 2021 Honda CR-V | [EPA 43472](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43472) · CR-V FWD · 1.5 L · Automatic (variable gear ratios) | 28 / 34 | [15738](https://api.nhtsa.gov/SafetyRatings/VehicleId/15738), [15733](https://api.nhtsa.gov/SafetyRatings/VehicleId/15733) |
| 2022 Honda Civic | [EPA 44131](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=44131) · Civic 4Dr · 1.5 L · Automatic (variable gear ratios) | 33 / 42 | [16478](https://api.nhtsa.gov/SafetyRatings/VehicleId/16478) |
| 2025 Honda HR-V | [EPA 47783](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47783) · HR-V FWD · 2.0 L · Automatic (variable gear ratios) | 26 / 32 | [20071](https://api.nhtsa.gov/SafetyRatings/VehicleId/20071), [20070](https://api.nhtsa.gov/SafetyRatings/VehicleId/20070) |
| 2025 Honda Odyssey | [EPA 48254](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48254) · Odyssey · 3.5 L · Automatic (S10) | 19 / 28 | [20095](https://api.nhtsa.gov/SafetyRatings/VehicleId/20095) |
| 2025 Honda Passport | [EPA 48092](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48092) · Passport AWD · 3.5 L · Automatic (S9) | 19 / 24 | [20097](https://api.nhtsa.gov/SafetyRatings/VehicleId/20097), [20096](https://api.nhtsa.gov/SafetyRatings/VehicleId/20096) |
| 2025 Honda Pilot | [EPA 47728](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47728) · Pilot FWD · 3.5 L · Automatic (S10) | 19 / 27 | [20047](https://api.nhtsa.gov/SafetyRatings/VehicleId/20047), [20046](https://api.nhtsa.gov/SafetyRatings/VehicleId/20046) |
| 2025 Honda Ridgeline | [EPA 48246](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48246) · Ridgeline AWD · 3.5 L · Automatic (S9) | 18 / 24 | [20102](https://api.nhtsa.gov/SafetyRatings/VehicleId/20102), [20101](https://api.nhtsa.gov/SafetyRatings/VehicleId/20101) |
| 2022 Hyundai Elantra | [EPA 43971](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43971) · Elantra · 1.6 L · Automatic (AM-S7) | 28 / 36 | [15976](https://api.nhtsa.gov/SafetyRatings/VehicleId/15976) |
| 2025 Hyundai Kona | [EPA 48064](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48064) · Kona FWD · 1.6 L · Automatic (S8) | 26 / 32 | [20567](https://api.nhtsa.gov/SafetyRatings/VehicleId/20567), [20566](https://api.nhtsa.gov/SafetyRatings/VehicleId/20566) |
| 2025 Hyundai Palisade | [EPA 47951](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47951) · Palisade FWD · 3.8 L · Automatic (S8) | 19 / 26 | [20587](https://api.nhtsa.gov/SafetyRatings/VehicleId/20587), [20586](https://api.nhtsa.gov/SafetyRatings/VehicleId/20586) |
| 2025 Hyundai Santa Cruz | [EPA 48257](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48257) · Santa Cruz FWD · 2.5 L · Automatic (S8) | 22 / 30 | [20589](https://api.nhtsa.gov/SafetyRatings/VehicleId/20589), [20588](https://api.nhtsa.gov/SafetyRatings/VehicleId/20588) |
| 2025 Hyundai Santa Fe | [EPA 48258](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48258) · Santa Fe FWD · 2.5 L · Automatic (AM-S8) | 20 / 29 | [20570](https://api.nhtsa.gov/SafetyRatings/VehicleId/20570), [20569](https://api.nhtsa.gov/SafetyRatings/VehicleId/20569) |
| 2021 Hyundai Sonata | [EPA 42790](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=42790) · Sonata · 1.6 L · Automatic (S8) | 27 / 37 | [15694](https://api.nhtsa.gov/SafetyRatings/VehicleId/15694) |
| 2022 Hyundai Tucson | [EPA 43704](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43704) · Tucson FWD · 2.5 L · Automatic (S8) | 26 / 33 | [17102](https://api.nhtsa.gov/SafetyRatings/VehicleId/17102), [17101](https://api.nhtsa.gov/SafetyRatings/VehicleId/17101), [15989](https://api.nhtsa.gov/SafetyRatings/VehicleId/15989), [15964](https://api.nhtsa.gov/SafetyRatings/VehicleId/15964) |
| 2025 Jeep Grand Cherokee | [EPA 48564](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48564) · Grand Cherokee 4WD · 3.6 L · Automatic 8-spd | 19 / 26 | [20165](https://api.nhtsa.gov/SafetyRatings/VehicleId/20165), [20164](https://api.nhtsa.gov/SafetyRatings/VehicleId/20164) |
| 2025 Jeep Wrangler | [EPA 48533](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48533) · Wrangler 4dr 4WD · 3.6 L · Manual 6-spd | 16 / 22 | Missing |
| 2025 Kia Carnival | [EPA 47784](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47784) · Carnival · 3.5 L · Automatic (S8) | 18 / 26 | Missing |
| 2021 Kia Forte | [EPA 42781](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=42781) · Forte · 1.6 L · Automatic (AM-S7) | 27 / 35 | [15637](https://api.nhtsa.gov/SafetyRatings/VehicleId/15637) |
| 2025 Kia K4 | [EPA 48179](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48179) · K4 · 2.0 L · Automatic (AV-S1) | 29 / 39 | [20718](https://api.nhtsa.gov/SafetyRatings/VehicleId/20718) |
| 2022 Kia K5 | [EPA 43897](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43897) · K5 · 1.6 L · Automatic (S8) | 29 / 38 | [15951](https://api.nhtsa.gov/SafetyRatings/VehicleId/15951) |
| 2025 Kia Seltos | [EPA 47961](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47961) · Seltos AWD · 1.6 L · Automatic (S8) | 24 / 27 | [20716](https://api.nhtsa.gov/SafetyRatings/VehicleId/20716), [20715](https://api.nhtsa.gov/SafetyRatings/VehicleId/20715) |
| 2025 Kia Sorento | [EPA 48068](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48068) · Sorento FWD · 2.5 L · Automatic (S8) | 23 / 31 | [20728](https://api.nhtsa.gov/SafetyRatings/VehicleId/20728), [20727](https://api.nhtsa.gov/SafetyRatings/VehicleId/20727) |
| 2022 Kia Sportage | [EPA 43749](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43749) · Sportage FWD · 2.0 L · Automatic (S6) | 20 / 28 | [16607](https://api.nhtsa.gov/SafetyRatings/VehicleId/16607), [16604](https://api.nhtsa.gov/SafetyRatings/VehicleId/16604) |
| 2025 Kia Telluride | [EPA 48521](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48521) · Telluride FWD · 3.8 L · Automatic (S8) | 20 / 26 | [20731](https://api.nhtsa.gov/SafetyRatings/VehicleId/20731), [20730](https://api.nhtsa.gov/SafetyRatings/VehicleId/20730) |
| 2021 Lexus ES | [EPA 43076](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43076) · ES 350 · 3.5 L · Automatic (S8) | 22 / 32 | [15801](https://api.nhtsa.gov/SafetyRatings/VehicleId/15801) |
| 2025 Lexus GX | NRCan · GX 550 · 3.4 L · AS10 | 15 / 21 | Missing |
| 2021 Lexus IS | [EPA 43346](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43346) · IS 300 · 2.0 L · Automatic (S8) | 21 / 31 | [15838](https://api.nhtsa.gov/SafetyRatings/VehicleId/15838), [15803](https://api.nhtsa.gov/SafetyRatings/VehicleId/15803) |
| 2025 Lexus NX | [EPA 47797](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47797) · NX 350 AWD · 2.4 L · Automatic (S8) | 21 / 28 | Missing |
| 2021 Lexus RX | [EPA 43124](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43124) · RX 350 · 3.5 L · Automatic (S8) | 20 / 27 | [15959](https://api.nhtsa.gov/SafetyRatings/VehicleId/15959), [15958](https://api.nhtsa.gov/SafetyRatings/VehicleId/15958), [15842](https://api.nhtsa.gov/SafetyRatings/VehicleId/15842), [15808](https://api.nhtsa.gov/SafetyRatings/VehicleId/15808) |
| 2022 Mazda CX-30 | [EPA 45114](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=45114) · CX-30 4WD · 2.5 L · Automatic (S6) | 24 / 31 | [16099](https://api.nhtsa.gov/SafetyRatings/VehicleId/16099), [16093](https://api.nhtsa.gov/SafetyRatings/VehicleId/16093) |
| 2021 Mazda CX-5 | [EPA 43125](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43125) · CX-5 2WD · 2.5 L · Automatic (S6) | 25 / 31 | [15172](https://api.nhtsa.gov/SafetyRatings/VehicleId/15172), [15166](https://api.nhtsa.gov/SafetyRatings/VehicleId/15166) |
| 2025 Mazda CX-50 | [EPA 48273](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48273) · CX-50 4WD · 2.5 L · Automatic (S6) | 25 / 31 | [20110](https://api.nhtsa.gov/SafetyRatings/VehicleId/20110) |
| 2025 Mazda CX-70 | [EPA 48133](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48133) · CX-70 4WD · 3.3 L · Automatic (S8) | 23 / 28 | [20115](https://api.nhtsa.gov/SafetyRatings/VehicleId/20115) |
| 2025 Mazda CX-90 | [EPA 48568](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48568) · CX-90 4WD · 3.3 L · Automatic (S8) | 24 / 28 | [20113](https://api.nhtsa.gov/SafetyRatings/VehicleId/20113) |
| 2025 Mazda MX-5 Miata | NRCan · MX-5 · 2.0 L · AS6 | 26 / 35 | Missing |
| 2021 Mazda Mazda3 | [EPA 43053](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43053) · 3 5-Door 2WD · 2.5 L · Automatic (S6) | 26 / 34 | [15169](https://api.nhtsa.gov/SafetyRatings/VehicleId/15169), [15162](https://api.nhtsa.gov/SafetyRatings/VehicleId/15162) |
| 2025 Mercedes-Benz C 300 | [EPA 47992](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47992) · C300 · 2.0 L · Automatic 9-spd | 25 / 35 | Missing |
| 2025 Mercedes-Benz GLC 300 | [EPA 48275](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48275) · GLC300 4matic · 2.0 L · Automatic 9-spd | 23 / 31 | Missing |
| 2021 Nissan Altima | [EPA 43390](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43390) · Altima · 2.5 L · Automatic (variable gear ratios) | 28 / 39 | [15545](https://api.nhtsa.gov/SafetyRatings/VehicleId/15545), [15525](https://api.nhtsa.gov/SafetyRatings/VehicleId/15525) |
| 2025 Nissan Frontier | [EPA 48514](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48514) · Frontier 4WD · 3.8 L · Automatic (S9) | 17 / 21 | [20750](https://api.nhtsa.gov/SafetyRatings/VehicleId/20750), [20749](https://api.nhtsa.gov/SafetyRatings/VehicleId/20749) |
| 2025 Nissan Kicks | [EPA 48259](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48259) · Kicks · 2.0 L · Automatic (variable gear ratios) | 28 / 35 | [20760](https://api.nhtsa.gov/SafetyRatings/VehicleId/20760), [20759](https://api.nhtsa.gov/SafetyRatings/VehicleId/20759) |
| 2025 Nissan Murano | NRCan · Murano AWD · 2.0 L · AS9 | 22 / 27 | [20756](https://api.nhtsa.gov/SafetyRatings/VehicleId/20756), [20755](https://api.nhtsa.gov/SafetyRatings/VehicleId/20755) |
| 2025 Nissan Pathfinder | [EPA 48606](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48606) · Pathfinder 2WD · 3.5 L · Automatic (S9) | 20 / 27 | [20746](https://api.nhtsa.gov/SafetyRatings/VehicleId/20746), [20745](https://api.nhtsa.gov/SafetyRatings/VehicleId/20745) |
| 2021 Nissan Rogue | [EPA 43770](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43770) · Rogue FWD · 1.5 L · Automatic (AV-S8) | 30 / 37 | [16050](https://api.nhtsa.gov/SafetyRatings/VehicleId/16050), [16049](https://api.nhtsa.gov/SafetyRatings/VehicleId/16049), [15551](https://api.nhtsa.gov/SafetyRatings/VehicleId/15551), [15539](https://api.nhtsa.gov/SafetyRatings/VehicleId/15539) |
| 2021 Nissan Sentra | [EPA 43539](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43539) · Sentra · 2.0 L · Automatic (variable gear ratios) | 29 / 39 | [15524](https://api.nhtsa.gov/SafetyRatings/VehicleId/15524) |
| 2025 Nissan Z | NRCan · Z · 3.0 L · AS9 | 19 / 27 | Missing |
| 2025 Porsche 911 | [EPA 48589](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48589) · 911 Carrera · 3.0 L · Automatic (AM-S8) | 18 / 25 | Missing |
| 2025 Ram 1500 | [EPA 47725](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47725) · 1500 4WD · 3.0 L · Automatic 8-spd | 17 / 24 | [20043](https://api.nhtsa.gov/SafetyRatings/VehicleId/20043), [20042](https://api.nhtsa.gov/SafetyRatings/VehicleId/20042) |
| 2025 Subaru Ascent | [EPA 48573](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48573) · Ascent · 2.4 L · Automatic (AV-S8) | 20 / 26 | [20210](https://api.nhtsa.gov/SafetyRatings/VehicleId/20210) |
| 2025 Subaru BRZ | [EPA 48485](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48485) · BRZ · 2.4 L · Automatic (S6) | 21 / 30 | Missing |
| 2021 Subaru Crosstrek | [EPA 42606](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=42606) · Crosstrek AWD · 2.0 L · Automatic (AV-S8) | 28 / 33 | [15632](https://api.nhtsa.gov/SafetyRatings/VehicleId/15632) |
| 2021 Subaru Forester | [EPA 42792](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=42792) · Forester AWD · 2.5 L · Automatic (AV-S7) | 26 / 33 | [15635](https://api.nhtsa.gov/SafetyRatings/VehicleId/15635) |
| 2025 Subaru Impreza | [EPA 48507](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48507) · Impreza · 2.0 L · Automatic (AV-S8) | 27 / 34 | [20204](https://api.nhtsa.gov/SafetyRatings/VehicleId/20204) |
| 2021 Subaru Outback | [EPA 42859](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=42859) · Outback AWD · 2.4 L · Automatic (AV-S8) | 23 / 30 | [15629](https://api.nhtsa.gov/SafetyRatings/VehicleId/15629) |
| 2025 Subaru WRX | NRCan · WRX AWD · 2.4 L · AV8 | 19 / 25 | [20207](https://api.nhtsa.gov/SafetyRatings/VehicleId/20207) |
| 2025 Toyota 4Runner | NRCan · 4Runner 4WD (Part-Time 4WD) · 2.4 L · AS8 | 19 / 25 | [20832](https://api.nhtsa.gov/SafetyRatings/VehicleId/20832), [20831](https://api.nhtsa.gov/SafetyRatings/VehicleId/20831), [20830](https://api.nhtsa.gov/SafetyRatings/VehicleId/20830) |
| 2022 Toyota Camry | [EPA 44348](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=44348) · Camry LE/SE · 2.5 L · Automatic (S8) | 28 / 39 | [16662](https://api.nhtsa.gov/SafetyRatings/VehicleId/16662), [16632](https://api.nhtsa.gov/SafetyRatings/VehicleId/16632) |
| 2022 Toyota Corolla | [EPA 44070](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=44070) · Corolla · 1.8 L · Automatic (variable gear ratios) | 30 / 38 | [16634](https://api.nhtsa.gov/SafetyRatings/VehicleId/16634) |
| 2025 Toyota Corolla Cross | NRCan · Corolla Cross · 2.0 L · AV10 | 31 / 33 | [20255](https://api.nhtsa.gov/SafetyRatings/VehicleId/20255), [20254](https://api.nhtsa.gov/SafetyRatings/VehicleId/20254) |
| 2025 Toyota Crown | [EPA 47937](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47937) · Crown AWD · 2.4 L · Automatic (AV-S6) | 29 / 32 | [20284](https://api.nhtsa.gov/SafetyRatings/VehicleId/20284) |
| 2025 Toyota GR Supra | [EPA 47967](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=47967) · GR Supra · 3.0 L · Automatic (S8) | 23 / 31 | Missing |
| 2025 Toyota GR86 | NRCan · GR86 · 2.4 L · AS6 | 21 / 30 | Missing |
| 2025 Toyota Grand Highlander | NRCan · Grand Highlander AWD XLE · 2.4 L · AS8 | 21 / 27 | [20287](https://api.nhtsa.gov/SafetyRatings/VehicleId/20287) |
| 2025 Toyota Highlander | NRCan · Highlander AWD · 2.4 L · AS8 | 21 / 28 | [20270](https://api.nhtsa.gov/SafetyRatings/VehicleId/20270), [20269](https://api.nhtsa.gov/SafetyRatings/VehicleId/20269) |
| 2025 Toyota Prius | NRCan · Prius AWD · 2.0 L · AV | 49 / 50 | [20258](https://api.nhtsa.gov/SafetyRatings/VehicleId/20258), [20257](https://api.nhtsa.gov/SafetyRatings/VehicleId/20257) |
| 2021 Toyota RAV4 | [EPA 42959](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=42959) · RAV4 · 2.5 L · Automatic (S8) | 27 / 35 | [15849](https://api.nhtsa.gov/SafetyRatings/VehicleId/15849), [15825](https://api.nhtsa.gov/SafetyRatings/VehicleId/15825) |
| 2025 Toyota Sequoia | [EPA 48575](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48575) · Sequoia 4WD · 3.4 L · Automatic (S10) | 19 / 22 | Missing |
| 2025 Toyota Sienna | NRCan · Sienna · 2.5 L · AV | 36 / 36 | [20266](https://api.nhtsa.gov/SafetyRatings/VehicleId/20266), [20265](https://api.nhtsa.gov/SafetyRatings/VehicleId/20265) |
| 2025 Toyota Tacoma | NRCan · Tacoma 4WD · 2.4 L · M6 | 18 / 23 | [20279](https://api.nhtsa.gov/SafetyRatings/VehicleId/20279), [20278](https://api.nhtsa.gov/SafetyRatings/VehicleId/20278) |
| 2025 Toyota Tundra | [EPA 48516](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48516) · Tundra 4WD · 3.4 L · Automatic (S10) | 17 / 22 | [20275](https://api.nhtsa.gov/SafetyRatings/VehicleId/20275), [20274](https://api.nhtsa.gov/SafetyRatings/VehicleId/20274) |
| 2025 Volkswagen Atlas | [EPA 48547](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48547) · Atlas SE 4motion · 2.0 L · Automatic (S8) | 19 / 26 | [20368](https://api.nhtsa.gov/SafetyRatings/VehicleId/20368), [20367](https://api.nhtsa.gov/SafetyRatings/VehicleId/20367) |
| 2021 Volkswagen Jetta | [EPA 43248](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43248) · Jetta · 1.4 L · Automatic (S8) | 29 / 39 | [15575](https://api.nhtsa.gov/SafetyRatings/VehicleId/15575) |
| 2020 Volkswagen Passat | [EPA 42297](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=42297) · Passat · 2.0 L · Automatic (S6) | 23 / 34 | [15025](https://api.nhtsa.gov/SafetyRatings/VehicleId/15025) |
| 2025 Volkswagen Taos | NRCan · Taos · 1.5 L · AS8 | 28 / 36 | [20382](https://api.nhtsa.gov/SafetyRatings/VehicleId/20382), [20381](https://api.nhtsa.gov/SafetyRatings/VehicleId/20381) |
| 2021 Volkswagen Tiguan | [EPA 43019](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=43019) · Tiguan · 2.0 L · Automatic (S8) | 23 / 29 | [15584](https://api.nhtsa.gov/SafetyRatings/VehicleId/15584), [15578](https://api.nhtsa.gov/SafetyRatings/VehicleId/15578) |
| 2025 Volvo XC60 | [EPA 48108](https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=48108) · XC60 B5 AWD · 2.0 L · Automatic (S8) | 23 / 30 | [20131](https://api.nhtsa.gov/SafetyRatings/VehicleId/20131) |

## Safety reports · AA-111 · December 15, 2026

The [snapshot](data/reports.json) covers 105 models and 1,072 model years. 1,067 have matched complaints and 952 have matched recall campaigns. No records matched the 2025–26 Subaru BRZ or the 2026 Toyota GR86, Toyota GR Supra and Nissan Z. Check the VIN directly for outstanding recalls.

The [importer](scripts/build_reports.py) matches make, model family and exact year. It combines some hybrid and trim names, groups Toyota 86 under GR86 and uses Silverado 1500 records for Silverado. It can miss alternate names. Counts apply to matched variants together. Count each [complaint number](https://static.nhtsa.gov/odi/ffdd/cmpl/CMPL.txt) and [campaign number](https://static.nhtsa.gov/odi/ffdd/rcl/RCL.txt) once per model year. Count each complaint once per broad component and show up to three named components. Reports may overlap or remain unverified. No records establish an individual car’s condition or a failure rate.

To refresh, download [complaints](https://static.nhtsa.gov/odi/ffdd/cmpl/FLAT_CMPL.zip) as FLAT_CMPL.zip and [recalls](https://static.nhtsa.gov/odi/ffdd/rcl/FLAT_RCL_POST_2010.zip) as recalls.zip in a private folder outside the project. Run these commands there. Keep raw files and extracts out of the site.

```sh
unzip -p FLAT_CMPL.zip | LC_ALL=C awk -F '\t' '$6>=2015 && $6<=2026 && $46=="V"{print $2 "\t" $4 "\t" $5 "\t" $6 "\t" $12 "\t" $17}' > complaints.tsv
unzip -p recalls.zip | LC_ALL=C awk -F '\t' '$5>=2015 && $5<=2026 && $11=="V"{print $2 "\t" $3 "\t" $4 "\t" $5 "\t" $7 "\t" $16}' > recalls.tsv
```

From the project root run `python3 scripts/build_reports.py /path/to/extracts YYYY-MM-DD` with the actual download date. Check record counts and unmatched years before replacing the preview. New downloads may differ.

## Running costs · AA-106

Divide city miles by city MPG and highway miles by highway MPG, then multiply total gallons by fuel price. Add service cost per mile and 12 monthly repair deposits. Use constant prices over the chosen period. The starting fuel price and driving pattern are examples. Repair savings start at zero. Rounded totals exclude purchase, financing, insurance, taxes and depreciation. None of these inputs change AAS.

## Reliability import review · AA-111 · December 15, 2026

[When Cars Fail](https://whencarsfail.com/data/) by Numbers Publishing, method-verdicts.csv v1.2, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [research extract](research/inspections.json) selects exact make, model and year matches and reduces the columns to ready and failed counts. Run `python3 scripts/import_inspections.py /path/to/method-verdicts.csv` with the [original file](https://whencarsfail.com/wp-content/uploads/wcf-data/csv/method-verdicts.csv). The script checks the snapshot hash and recalculates rates. The [method](https://whencarsfail.com/method/) covers first noncommercial New Jersey inspections during 2025 where the computer was ready. Matched 324 model years across 72 models from 2015–2021. Engine and emissions tests cannot establish unscheduled repair frequency. No inspection data enters the website.

### Importing reviewed repair scores

Run `node scripts/import_reliability.js reviewed.json` to check a JSON array. Append `--apply` only after independent review to merge the whole batch into data/evidence.json. Each record needs the following fields.

- modelId, year and metric set to unscheduled_repairs for the metric field.
- vehicles, vehicleYears and repairs for a cohort that includes vehicles without repairs.
- ageBand, mileageBand and period for comparable exposure.
- score above 0 through 10, method describing its derivation, source as an HTTPS URL, reuse terms, reviewedBy and verified set to true.

Check the original publication, eligible years, correct market, sampling, repair definition, score calibration and reuse terms manually. Input checks alone cannot authenticate evidence. Use only public aggregate data and a public reviewer identifier. No qualifying repair scores were imported. Test fixtures must never be applied to the catalog.
