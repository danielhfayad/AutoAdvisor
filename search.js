// Models arrive newest first. Keep one representative year per model.
function searchModels(models, { query = "", make, body, year, maxPrice, quick, sort }, favorites = new Set()) {
  const normalize = text => text.toLowerCase().replace(/[-.]/g, "");
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const limit = Math.min(Number(maxPrice || Infinity), quick === "budget" ? 18000 : Infinity);
  const results = [];

  for (const model of models) {
    if (make && model.make !== make || body && model.body !== body) continue;
    if (quick === "favorites" && !favorites.has(model.id)) continue;
    if (quick === "suv" && model.body !== "SUV") continue;
    if (quick === "truck" && model.body !== "Truck") continue;
    if (quick === "luxury" && !["Lexus", "Acura"].includes(model.make)) continue;

    const name = normalize([model.make, model.model, model.body, ...(model.base.bestFor || [])].join(" "));
    const matches = model.yearData.filter(car =>
      (!year || car.year === Number(year)) &&
      car.priceEstimateMin <= limit &&
      terms.every(term => /^20[0-9]{0,2}$/.test(term) ? String(car.year).startsWith(term) : name.includes(term)) &&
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
