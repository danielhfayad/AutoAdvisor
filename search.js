// Models arrive newest first. Keep one representative year per model.
function searchModels(models, { query = "", make, body, year, maxPrice, quick, sort }, favorites = new Set()) {
  const normalize = text => text.toLowerCase().replace(/[-.]/g, "");
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const limit = Math.min(Number(maxPrice || Infinity), quick === "budget" ? 18000 : Infinity);
  const results = [];

  for (const model of models) {
    if (make && model.make !== make || body && model.body !== body) continue;
    if (quick === "pilot" && !model.base.pilot) continue;
    if (quick === "favorites" && !favorites.has(model.id)) continue;
    if (quick === "suv" && model.body !== "SUV") continue;
    if (quick === "truck" && model.body !== "Truck") continue;
    if (quick === "luxury" && !["Lexus", "Acura", "BMW", "Porsche", "Mercedes-Benz", "Audi", "Volvo"].includes(model.make)) continue;

    const name = normalize([model.make, model.model, model.body, ...(model.base.bestFor || [])].join(" "));
    const compactName = normalize(model.model).replace(/\s/g, "");
    const matches = model.yearData.filter(car =>
      (!year || car.year === Number(year)) &&
      car.priceEstimateMin <= limit &&
      terms.every(term => /^20[0-9]{0,2}$/.test(term) ? String(car.year).startsWith(term) : name.includes(term) || compactName.startsWith(term)) &&
      (quick !== "mpg" || car.mpgCity + car.mpgHwy >= 68) &&
      (quick !== "reliable" || car.reliabilityScore >= 8)
    );
    if (!matches.length) continue;
    if (sort === "priceAsc") matches.sort((a,b) => a.priceEstimateMin - b.priceEstimateMin);
    results.push({ ...model, yearData: matches });
  }
  return results;
}

if (typeof module !== "undefined") module.exports = searchModels;

// Pilot records represent a single year. Never extrapolate them across generations.
function importPilot(catalog, additions) {
  const key = c => (c.make+" "+c.model).toLowerCase().replace(/[^a-z0-9]/g,"");
  const seen = new Set(catalog.map(key));
  for (const car of additions) {
    if (seen.has(key(car))) throw new Error("Duplicate model: " + car.model);
    if (!car.pilot || !car.make || !car.model || car.imageModelYear !== car.year ||
        !Number.isInteger(car.year) || !Number.isFinite(car.priceEstimateMin) ||
        !Number.isFinite(car.priceEstimateMax) || car.priceEstimateMin <= 0 ||
        car.priceEstimateMax < car.priceEstimateMin) throw new Error("Invalid pilot record: " + car.id);
    seen.add(key(car));
  }
  return catalog.concat(additions);
}
if (typeof module !== "undefined") module.exports.importPilot = importPilot;
