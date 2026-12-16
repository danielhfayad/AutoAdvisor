# AutoAdvisor Score · Design brief

December 15, 2026 · Planned work · AA-107, AA-111 and AA-112

**What does AAS answer?** How good is this model year compared with similar cars? Overall quality comes first. Dependability and value for money matter to shoppers across budgets.

## AAS 2.0 · AA-112 · Editorial release

[Try AutoAdvisor](https://danielhfayad.github.io/AutoAdvisor/#home) and open About for the formula. The original demo remains separate. Each [editorial profile](data/editorial.json) records the vehicle class, six judgments and a short trade-off. These are subjective assessments based on general knowledge. They have not been validated against owner outcomes.

- Compare efficiency with the full class for that year. A class can be small. Filters, quiz answers, age and absolute price do not change an editorial score.
- Score the first engine on cards, the gauge and comparisons. Show alternative engine scores in the breakdown. Only use unambiguous model-year safety stars. Tested configurations can differ.
- Use the latest reviewed reliability entry for the same model up to the selected year when available. Keep the source year visible. No verified histories have been imported. Use the [reviewed repair importer](DATA-SOURCES.md#importing-reviewed-repair-scores) for new data.
- Keep insurance, recall counts, complaints and inspection results outside the score.

## Coverage and limitations

All 105 profiles are in the local preview. Across 1,072 model years, MPG and matched safety data can change. Most other inputs are model-wide. Selected editorial adjustments reflect the [2018 Accord](https://hondanews.com/en-US/releases/2018-honda-accord-press-kit-powertrain), [2025 Camry](https://pressroom.toyota.com/toyota-camry-goes-exclusively-hybrid-plus-a-new-look-and-more-technology/), [2022 Tundra](https://pressroom.toyota.com/absolute-powerhouse-next-generation-2022-toyota-tundra/) and [2021 Sienna](https://pressroom.toyota.com/toyota-launches-all-new-2021-sienna-to-suit-a-variety-of-lifestyles/). Manufacturer references identify changes. AutoAdvisor assigns the points.

Latest grades cluster in A and B. No minimum grade or distribution target is enforced. Review five comparable model years before release and check whether the differences help shoppers.

## Reliability source review

The expanded preview has 99 models with a 2023 entry. The [2026 J.D. Power dependability study](https://www.jdpower.com/business/press-releases/2026-us-vehicle-dependability-study-vds) covers 2023 vehicles after three years. Year overlap alone does not establish a match or grant permission to republish results.

[Safety reports](DATA-SOURCES.md) help shoppers investigate specific concerns. NHTSA treats [warranty claim data as confidential](https://static.nhtsa.gov/odi/ewr/Documents/EWRConfidentiality.pdf). Seek permission to use repair records that include vehicles with no repairs. For five comparable configurations, measure unexpected repair visits per 100 vehicle-years within similar age and mileage bands. Check repeat visits, sample size and uncertainty before proposing grades.

Record the vehicle, market, source, observation period, sample size, denominator and reuse terms. Separate observed outcomes from predictions. Do not infer failure rates from raw complaints or give missing records a default score.

**Next review** — Validate peer groups and define the evidence needed to replace editorial reliability estimates.
