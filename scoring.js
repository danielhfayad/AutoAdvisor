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

// Source records describe one configuration in one year. Never inherit a demo grade.
function researchVariant(car, record, modelId) {
  const fuel = record?.fuel;
  if (record?.year !== car.year || !(Number.isInteger(fuel?.source) || ["EPA","NRCan","2025","2026","Nissan","Kia"].includes(fuel?.source)) ||
      ![fuel.city, fuel.hwy].every(n => Number.isFinite(n) && n > 0) ||
      !record.safety.every(s => Number.isInteger(s.stars) && s.stars >= 1 && s.stars <= 5)) {
    throw new Error("Invalid source record for " + car.id);
  }
  return {
    ...car, id: modelId + "-" + car.year, modelId, evidence: record,
    mpgCity: fuel.city, mpgHwy: fuel.hwy, aas: null, factors: [],
    reliabilityScore: null, ratings: {}, maintenanceCost: null, mileageLife: null,
    bestFor: [], pros: [], cons: [], yearsToAvoid: [], yearsToConsider: [], commonIssues: []
  };
}
if (typeof module !== "undefined") module.exports.researchVariant = researchVariant;

// Preview only. Keep the estimate separate from measured reliability and the quiz.
function latestReliability(variant, history = []) {
  return history.filter(r => r.modelId === variant.modelId &&
    Number.isInteger(r.year) && r.year <= variant.year && r.year > 1900 &&
    Number.isFinite(r.score) && r.score > 0 && r.score <= 10 &&
    r.verified === true && typeof r.source === "string" && r.source.trim())
    .sort((a,b) => b.year - a.year)[0];
}

const editorialWeights = {
  reliability:25, longevity:15, upkeep:15, safety:15, driving:10, comfort:10, efficiency:5, value:5
};
function editorialGrade(n) {
  return [[9.5,"A+"],[9,"A"],[8.5,"A−"],[8,"B+"],[7.5,"B"],[7,"B−"],[6,"C"],[5,"D"],[0,"F"]]
    .find(([min]) => n >= min)?.[1] || "—";
}

// Benchmarks use the full catalog, never the filtered search results.
function classBenchmarks(cars, years, profiles) {
  const groups = {};
  for (const car of cars) {
    const group = profiles[car.id.replace(/-\d{4}$/, "")].group;
    for (const [year, engines] of Object.entries(years[car.id])) {
      const [,,,city,hwy] = engines[0];
      (groups[group + year] ??= []).push((city+hwy)/2);
    }
  }
  return Object.fromEntries(Object.entries(groups).map(([key,values]) => {
    values.sort((a,b)=>a-b);
    const mid = Math.floor(values.length/2);
    return [key, (values[mid]+values[Math.floor((values.length-1)/2)])/2];
  }));
}

function estimateAAS(variant, record, history, profile, benchmark) {
  const {modelId, year} = variant;
  const {engine="",city,hwy} = record.fuel;
  const latest = latestReliability(variant,history);
  const p = {...profile};
  // Editorial revisions by powertrain era. No automatic age deduction.
  if (modelId==="toyota-camry") {
    if (year < 2025) p.comfort = year < 2018 ? 7.7 : 8.4;
    if (engine.startsWith("3.5")) Object.assign(p,{driving:9,upkeep:8.2});
  }
  if (modelId==="honda-accord") {
    if (year < 2018) Object.assign(p,{comfort:8.1,reliability:8.9});
    if (engine.includes("V6")) Object.assign(p,{driving:9.2,upkeep:7.5});
    if (engine.includes("2.0 L 4-cyl turbo")) p.driving=9.3;
  }
  if (modelId==="toyota-tundra" && year < 2022)
    Object.assign(p,{reliability:9,longevity:9.3,comfort:7.2,driving:8});
  if (modelId==="toyota-sienna" && year < 2021)
    Object.assign(p,{comfort:8,driving:8.4,upkeep:8});
  const stars = [...new Set(record.safety.map(s => s.stars))];
  const safety = record.year===year && stars.length===1 ? stars[0]*2 : null;
  const mpg = (city+hwy)/2;
  const efficiency = Math.min(10,Math.max(0,8*mpg/benchmark));
  const basis = latest ? (latest.year===year ? "Same year" : "Carried forward") + " · " + latest.year + " · " + latest.source
    : "Editorial judgment, no verified repair history";
  const factors = [
    ["reliability","Reliability",latest?.score ?? p.reliability,basis],
    ["longevity","Longevity",p.longevity,"Expected durability with regular service"],
    ["upkeep","Maintenance and repairs",p.upkeep,"Higher means lower expected costs"],
    ["safety","Safety",safety,safety===null ? "Excluded · no single matching overall rating" : stars[0]+"/5 · NHTSA, matched configurations"],
    ["driving","Performance and handling",p.driving,"Driving response and capability for this class"],
    ["comfort","Comfort and technology",p.comfort,"Cabin usability and equipment"],
    ["efficiency","Fuel efficiency",efficiency,mpg+" avg MPG · class median "+benchmark],
    ["value","Value for money",p.value,"Capability and features for the price"]
  ].map(([key,name,score,input])=>({name,score,input,weight:editorialWeights[key]}));
  const active = factors.filter(f=>f.score!==null);
  if (active.some(f=>!Number.isFinite(f.score)||f.score<0||f.score>10) || !(benchmark>0))
    throw new Error("Invalid AAS profile for "+modelId);
  const total = active.reduce((sum,f)=>sum+f.score*f.weight,0);
  const aas = Math.round(total*10/active.reduce((sum,f)=>sum+f.weight,0)+1e-9)/10;
  return {aas,grade:editorialGrade(aas),basis,factors,label:"Editorial",group:p.group,summary:p.summary};
}
if (typeof module !== "undefined") Object.assign(module.exports,{estimateAAS,editorialGrade,classBenchmarks,editorialWeights,latestReliability});
