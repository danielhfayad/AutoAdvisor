// AAS v1. Fixed scales keep a car's grade independent of search results.
const aasWeights = { Reliability: 35, Safety: 20, Maintenance: 20, Efficiency: 15, Affordability: 10 };
function calculateAAS(car) {
  const maintenance = { Low: 10, "Low-Medium": 8, Medium: 6, "Medium-High": 4, High: 2 };
  const mpg = (car.mpgCity + car.mpgHwy) / 2;
  const midpoint = (car.priceEstimateMin + car.priceEstimateMax) / 2;
  const safety = car.ratings?.safety;
  const cost = maintenance[car.maintenanceCost];
  if (![car.reliabilityScore, safety, car.mpgCity, car.mpgHwy, car.priceEstimateMin,
        car.priceEstimateMax, cost].every(n => Number.isFinite(n) && n > 0) ||
      safety > 5 || car.reliabilityScore > 10 || car.priceEstimateMin > car.priceEstimateMax) {
    throw new RangeError("Invalid AAS inputs for " + car.id);
  }

  const scale = n => Math.min(10, Math.max(0, n));
  const factors = [
    ["Reliability", car.reliabilityScore, car.reliabilityScore + "/10"],
    ["Safety", safety * 2, safety + "/5 sample"],
    ["Maintenance", cost, car.maintenanceCost],
    ["Efficiency", scale((mpg - 10) / 3), mpg + " avg MPG"],
    ["Affordability", scale((50000 - midpoint) / 4000), "$" + midpoint.toLocaleString("en-US") + " midpoint"]
  ].map(([name, score, input]) => ({ name, score, input, weight: aasWeights[name] }));
  const total = factors.reduce((sum, f) => sum + f.score * f.weight, 0);
  return { aas: Math.round((total + 1e-9) / 10) / 10, factors };
}
if (typeof module !== "undefined") module.exports = { calculateAAS, aasWeights };

function letterGrade(score) {
  return [[9.7,"A+"],[9.3,"A"],[9,"A−"],[8.7,"B+"],[8.3,"B"],[8,"B−"],
    [7.7,"C+"],[7.3,"C"],[7,"C−"],[6.7,"D+"],[6.3,"D"],[6,"D−"],[0,"F"]]
    .find(([minimum]) => score >= minimum)?.[1] || "—";
}
if (typeof module !== "undefined") module.exports.letterGrade = letterGrade;
