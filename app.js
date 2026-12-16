const els = {
  cards: document.getElementById("cards"),
  emptyState: document.getElementById("emptyState"),
  emptyResetBtn: document.getElementById("emptyResetBtn"),
  searchInput: document.getElementById("searchInput"),
  makeSelect: document.getElementById("makeSelect"),
  yearSelect: document.getElementById("yearSelect"),
  bodySelect: document.getElementById("bodySelect"),
  priceSelect: document.getElementById("priceSelect"),
  sortSelect: document.getElementById("sortSelect"),
  status: document.getElementById("status"),
  resetBtn: document.getElementById("resetBtn"),
  inventorySection: document.getElementById("inventorySection"),
  inventoryCount: document.getElementById("inventoryCount"),
  starterBtn: document.getElementById("starterBtn"),
  starterModal: document.getElementById("starterModal"),
  starterClose: document.getElementById("starterClose"),
  starterRun: document.getElementById("starterRun"),
  starterResults: document.getElementById("starterResults"),
  qBudget: document.getElementById("qBudget"),
  qUse: document.getElementById("qUse"),
  qPriority: document.getElementById("qPriority"),
  qBody: document.getElementById("qBody"),
  qReliability: document.getElementById("qReliability"),
  qSpace: document.getElementById("qSpace"),
  brandHome: document.getElementById("brandHome"),
  navHome: document.getElementById("navHome"),
  navCompare: document.getElementById("navCompare"),
  navAbout: document.getElementById("navAbout"),
  pageHome: document.getElementById("pageHome"),
  pageCompare: document.getElementById("pageCompare"),
  pageAbout: document.getElementById("pageAbout"),
  compareA: document.getElementById("compareA"),
  compareYearA: document.getElementById("compareYearA"),
  compareB: document.getElementById("compareB"),
  compareYearB: document.getElementById("compareYearB"),
  compareGrid: document.getElementById("compareGrid"),
  compareSummary: document.getElementById("compareSummary"),
  carModal: document.getElementById("carModal"),
  carModalClose: document.getElementById("carModalClose"),
  carModalTitle: document.getElementById("carModalTitle"),
  carModalImg: document.getElementById("carModalImg"),
  carModalScore: document.getElementById("carModalScore"),
  carModalFacts: document.getElementById("carModalFacts"),
  carModalRatings: document.getElementById("carModalRatings"),
  carModalReasons: document.getElementById("carModalReasons"),
  carModalLists: document.getElementById("carModalLists"),
  aasPopover: document.getElementById("aasPopover")
};

const CURRENT_YEAR = 2026;


let rawCars = [];
let evidence = null;
let configurations = {};
let profiles;
let reports;
let models = [];
let activeQuickFilter = "";
let favorites = loadFavorites();
let activeModalModelId = "";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});


function loadFavorites() {
  try {
    return new Set(JSON.parse(localStorage.getItem("autoAdvisorFavorites") || "[]"));
  } catch {
    return new Set();
  }
}

function saveFavorites() {
  writeLocal("autoAdvisorFavorites", [...favorites]);
  writeLocal("aaYears",savedYears);
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function slugify(value = "") {
  return String(value).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function modelIdFromCar(car) {
  return `${slugify(car.make)}-${slugify(car.model)}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value, nearest) {
  return Math.round(value / nearest) * nearest;
}

function imageCaption(model) {
  return `AI-generated illustration · ${model.base.imageModelYear} model · Year, color and trim may differ`;
}

function buildModels(cars) {
  const medians = evidence && classBenchmarks(cars, configurations, profiles);
  return cars.map(car => {
    const id = modelIdFromCar(car);
    const records = configurations[car.id];
    const yearData = Object.keys(records).map(Number).sort((a,b) => b-a).map(year => {
      const engines = records[year];
      const [engine, name, transmission, city, hwy, source] = engines[0];
      const fuel = { engine, configuration: name, transmission, city, hwy, source };
      const variant = makeYearVariant(car, year, fuel);
      if (!evidence) return { ...variant, engines };
      // Crash tests only apply to their documented model year.
      const original = evidence[car.id];
      const safety = original?.year === year ? original.safety : [];
      const record = {year, fuel, safety};
      const research = researchVariant({ ...variant, engines, report: reports?.models?.[car.id]?.[year] }, record, id);
      const profile = profiles[id];
      const estimates = engines.map(([engine,,,city,hwy]) => estimateAAS(variant,
        {...record, fuel:{engine,city,hwy}}, original?.reliabilityHistory, profile, medians[profile.group+year]));
      return {...research, estimate:estimates[0], estimates};
    });
    return {
      id,
      make: car.make,
      model: car.model,
      body: car.body,
      base: car,
      yearData,
      imageUrl: car.imageUrl
    };
  });
}

function makeYearVariant(base, year, fuel) {
  const baseYear = Number(base.year || 2022);
  const yearOffset = year - baseYear;
  const age = CURRENT_YEAR - year;
  const depreciationFactor = yearOffset >= 0 ? Math.pow(1.07, yearOffset) : Math.pow(0.88, Math.abs(yearOffset));
  const priceMin = roundTo(Math.max(3500, (base.priceEstimateMin || base.price || 15000) * depreciationFactor), 500);
  const priceMax = roundTo(Math.max(priceMin + 2500, (base.priceEstimateMax || base.price || 22000) * depreciationFactor), 500);

  const mpgCity = fuel.city;
  const mpgHwy = fuel.hwy;
  const horsepower = base.horsepower ? Math.max(70, Math.round(base.horsepower + Math.max(0, yearOffset) * 2 - Math.max(0, -yearOffset) * 1.2)) : 0;

  const reliabilityAdjustment = year >= 2022 ? 0.1 : year <= 2017 ? -0.4 : -0.1;
  const reliabilityScore = Number(clamp((base.reliabilityScore || 7) + reliabilityAdjustment, 1, 10).toFixed(1));
  const ratings = { ...(base.ratings || {}) };
  if (year <= 2017) ratings.value = clamp((ratings.value || 3) + 0.2, 1, 5);
  if (year <= 2017) ratings.comfort = clamp((ratings.comfort || 3) - 0.2, 1, 5);

  let maintenanceCost = base.maintenanceCost || "Estimated";
  if (age >= 8 && maintenanceCost === "Low") maintenanceCost = "Low-Medium";
  if (age >= 8 && maintenanceCost === "Medium") maintenanceCost = "Medium-High";

  const variant = {
    ...base,
    id: `${modelIdFromCar(base)}-${year}`,
    modelId: modelIdFromCar(base),
    year,
    price: Math.round((priceMin + priceMax) / 2),
    priceEstimateMin: priceMin,
    priceEstimateMax: priceMax,
    mpgCity,
    mpgHwy,
    horsepower,
    reliabilityScore,
    maintenanceCost,
    ratings,
    notes: `${year} estimates for the ${base.make} ${base.model}. Select another year to update price, MPG, AAS, and ownership details.`,
    imageUrl: base.imageUrl
  };
  if (base.pilot) {
    // Hold unrated factors constant in the design preview.
    Object.assign(variant, {
      maintenanceCost: "Medium",
      reliabilityScore: 7, mileageLife: null,
      ratings: {safety: 3, comfort: 3, performance: 3, longevity: 3, value: 3, resale: 3}
    });
  }
  return evidence ? variant : { ...variant, ...calculateAAS(variant) };
}

function latestVariant(model) {
  return model.yearData[0];
}

function variantForYear(model, year) {
  const requested = Number(year);
  return model.yearData.find(item => item.year === requested) || latestVariant(model);
}

function avgMpg(car) {
  if (!car.mpgCity && !car.mpgHwy) return 0;
  return Math.round(((car.mpgCity || 0) + (car.mpgHwy || 0)) / 2);
}

function displayMpg(car) {
  if (!car.mpgCity && !car.mpgHwy) return "EV";
  return `${car.mpgCity}/${car.mpgHwy}`;
}

function priceRange(car) {
  if (!car.priceEstimateMin || !car.priceEstimateMax) return money.format(car.price || 0);
  return `${money.format(car.priceEstimateMin)}–${money.format(car.priceEstimateMax)}`;
}

function modelPriceRange(model) {
  const mins = model.yearData.map(item => item.priceEstimateMin);
  const maxes = model.yearData.map(item => item.priceEstimateMax);
  return `${money.format(Math.min(...mins))}–${money.format(Math.max(...maxes))}`;
}

function aasScore(car) {
  const value = car.estimate?.aas ?? car.aas;
  return Number.isFinite(value) ? value.toFixed(1) : "Pending";
}

function fuelSource(source) {
  if (Number.isInteger(source)) return "https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=" + source;
  if (source === "Nissan") return "https://usa.nissannews.com/en-US/releases/2026-nissan-altima-press-kit";
  if (source === "Kia") return "https://www.edmunds.com/kia/k5/2026/st-402073296/features-specs/";
  return "https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64";
}

function sourcePanel(car) {
  const safety = car.evidence?.safety || [];
  const rows = car.engines.map(([engine,name,gear,city,hwy]) =>
    `<li><div><strong>${escapeHtml(engine)}</strong><small>${escapeHtml(name)} · ${escapeHtml(gear)}</small></div><b>${city}/${hwy}</b></li>`).join("");
  const references = car.engines.map(([engine,,,,source]) =>
    `<li><a target="_blank" rel="noopener noreferrer" href="${fuelSource(source)}">${escapeHtml(engine)} fuel record ↗</a></li>`).join("");
  const links = safety.map(s =>
    `<li><a target="_blank" rel="noopener noreferrer" href="https://api.nhtsa.gov/SafetyRatings/VehicleId/${s.id}">${escapeHtml(s.description)} ↗</a> · ${s.stars}/5</li>`).join("");
  return `<div class="sources">
    <div class="spec-heading"><strong>${car.year} engines</strong><small>MPG city/hwy</small></div>
    <ul class="engine-list">${rows}</ul>
    <p>One example per engine listed. Cards and comparisons use the first configuration. Equipment varies by trim.</p>
    ${safety.length ? '<p>Overall safety · '+ [...new Set(safety.map(s=>s.stars+'/5'))].join(' or ')+' by configuration</p>' : ''}
    ${car.evidence ? recallBullet(car) : ""}
    <details><summary>Sources and test details</summary><ul>${references}${links}</ul>
      <a href="https://www.nhtsa.gov/vehicle/${car.year}/${encodeURIComponent(car.make)}/${encodeURIComponent(car.model)}" target="_blank" rel="noopener noreferrer">View ${car.year} NHTSA records ↗</a>
      <br><a href="https://www.nhtsa.gov/recalls" target="_blank" rel="noopener noreferrer">Check open recalls by VIN ↗</a>
      <br><a href="https://www.nhtsa.gov/nhtsa-datasets-and-apis" target="_blank" rel="noopener noreferrer">NHTSA report data ↗</a>
      <p>Check the exact configuration. Safety tests can cover different trims.</p>
      <a href="https://www.energy.gov/sites/default/files/2022-10/VTO_2021_APR_ANALYSIS_REPORT_FINAL_compliant.pdf#page=24" target="_blank" rel="noopener noreferrer">Vehicle class lifespan study ↗</a>
      <br><a href="https://www.energy.gov/cmei/vehicles/articles/fotw-1190-june-14-2021-battery-electric-vehicles-have-lower-scheduled" target="_blank" rel="noopener noreferrer">Scheduled maintenance study ↗</a>
    </details>
  </div>`;
}

function classLife(car) {
  return car.body === "Truck" ? 22.1 : car.body === "SUV" ? 18.6 : 16.2;
}

function recallBullet(car) {
  const count = car.report?.recalls;
  const label = count == null ? "Recall data couldn’t load"
    : count === 0 ? "No recall campaigns matched"
    : `${count} recall campaign${count === 1 ? "" : "s"}`;
  return `<ul class="recall-note"><li>${label} for the ${car.year} model year.</li></ul>`;
}

const startingPlan = {annualMiles:12000, cityShare:55, gasPrice:3.50, serviceRate:10.1, reserve:0, years:5};
let plan = {...startingPlan};

function ownershipContext(car) {
  const field = (key,label,max,step=1) => `<label>${label}
    <input type="number" required id="${key}" min="${key==="years"?1:0}" max="${max}" step="${step}" value="${plan[key]}"></label>`;
  return `<div class="planner">
    <h3>Ownership planning</h3>
    <p>Estimate running costs for the ${car.year} ${escapeHtml(car.model)}. Adjust the examples to fit your driving.</p>
    <label>Engine · city/highway MPG
      <select id="planEngine">${car.engines.map(([name,,,city,hwy],i) =>
        `<option value="${i}">${escapeHtml(name)} · ${city}/${hwy}</option>`).join("")}</select>
    </label>
    <div class="plan-fields">
      <label>Annual driving
        <select id="annualMiles">${[5000,7500,10000,12000,15000,20000,25000,30000].map(n =>
          `<option value="${n}" ${plan.annualMiles === n ? "selected" : ""}>${n.toLocaleString("en-US")} miles</option>`).join("")}</select>
      </label>
      ${field("years","Years to keep",30)}
      ${field("cityShare","City driving (%)",100)}
      ${field("gasPrice","Fuel ($/gal)",50,0.01)}
      ${field("serviceRate","Service (¢/mile)",200,0.1)}
      ${field("reserve","Repair fund ($/mo)",5000,0.01)}
    </div>
    <div id="ownershipFigures" aria-live="polite" aria-atomic="true"></div>
    <p>Service starts at a 2021 conventional-engine benchmark. Adjust for your vehicle. The repair fund is savings you choose. Excludes purchase, financing, insurance, taxes and depreciation.</p>
    <details><summary>Vehicle class lifespan</summary><p>Historical median from new for this class · ${classLife(car)} years. Individual mileage, condition and service history matter.</p></details>
    <button type="button" id="resetPlan">Reset estimates</button>
  </div>`;
}

function bindPlanner(car) {
  const panel = byId("quickFacts").querySelector(".planner");
  const output = byId("ownershipFigures");
  function refresh() {
    const invalid = panel.querySelector(":invalid");
    if (invalid) {
      output.textContent = invalid.labels[0].textContent.trim() + " · " + invalid.validationMessage;
      return;
    }
    for (const key of Object.keys(plan)) plan[key] = Number(byId(key).value);
    const [,,,city,highway] = car.engines[byId("planEngine").selectedIndex];
    const costs = planOwnership(plan,city,highway);
    output.innerHTML = `<div class="plan-totals"><strong>${money.format(costs.monthly)} / month</strong>
      <span>${money.format(costs.annual)} / year</span></div>
      <div class="plan-line">Annual fuel <b>${money.format(costs.fuel)}</b></div>
      <div class="plan-line">Scheduled service <b>${money.format(costs.service)}</b></div>
      <div class="plan-line">Repair fund <b>${money.format(costs.repairs)}</b></div>
      <div class="plan-line horizon">${costs.miles.toLocaleString("en-US")} miles over ${plan.years} ${plan.years===1?"year":"years"} <b>${money.format(costs.total)}</b></div>`;
  }
  panel.oninput = refresh;
  byId("resetPlan").onclick = () => {
    plan = {...startingPlan};
    for (const key of Object.keys(plan)) byId(key).value = plan[key];
    byId("planEngine").selectedIndex = 0;
    refresh();
  };
  refresh();
}

function configureResearchView(records) {
  const count = Object.values(records).filter(r => r.safety.length).length;
  const notice = document.querySelector(".notice");
  notice.textContent = "AAS 2.0 is an editorial rating. Tap ⓘ for our take on each car. Prices are estimates.";
  els.searchInput.placeholder = "Try 2025 Honda Pilot or SUV";
  document.querySelector("#pageCompare .hero-subtitle").textContent =
    "Compare editorial scores, estimated prices and fuel economy. Each score reflects the vehicle’s class.";
  document.querySelector("#pageAbout .hero-subtitle").textContent =
    "AAS 2.0 is our editorial assessment of a car within its class. It reflects our judgment about everyday ownership.";
  const cards = els.pageAbout.querySelectorAll(".about-card");
  cards[0].innerHTML = `<h3>How AAS 2.0 works</h3>
    <p>Reliability 25%, longevity 15%, maintenance and repairs 15%, safety 15%, performance and handling 10%, comfort and technology 10%, fuel efficiency 5% and value for money 5%.</p>
    <details class="breakdown"><summary>See the calculation</summary>
      <p>Each category scores up to 10. Multiply each score by its weight, divide the sum by the included weights and round once to one decimal.</p>
      <p>We double the NHTSA overall stars when the available tests for that model year agree. Otherwise we omit safety and rescale the remaining weights. Check the tested trim.</p>
      <p>We divide average city and highway MPG by the median for that class and year, multiply by 8 and cap at 10. Each model contributes its first listed engine to the median.</p>
      <p>Grade thresholds are A+ 9.5, A 9, A− 8.5, B+ 8, B 7.5, B− 7, C 6 and D 5. Below 5 earns F.</p>
    </details>`;
  cards[1].innerHTML = `<h3>What’s behind a rating?</h3>
    <p>We have fuel records for ${rawCars.length} models and overall safety ratings for at least one year of ${count}. Other factors are editorial estimates. We have no verified repair histories.</p>
    <p>Most judgments apply across a model’s years. Selected powertrain changes have separate assessments. Search filters and quiz answers never change the rating.</p>`;
  cards[2].querySelector("p").textContent = "Check the exact engine, trim, vehicle history, price and condition. AAS cannot predict an individual vehicle’s lifespan or repair bills.";
  els.sortSelect.querySelector('[value="reliabilityDesc"]').remove();
  els.sortSelect.value = "recommended";
  for (const option of ["safety","reliability","performance"]) els.qPriority.querySelector('[value="'+option+'"]').remove();
  els.qReliability.closest("label").remove();
  document.querySelector('[data-filter="reliable"]').remove();
  els.carModalRatings.closest("section").hidden = true;
  els.carModalLists.closest("section").hidden = true;
  els.carModalReasons.closest("section").hidden = true;
}

function aasDescription(model, car) {
  if (!car) return "Choose a year to see the AutoAdvisor Score.";

  if (car.estimate) {
    const {aas,grade,summary,group} = car.estimate;
    return `${car.year} ${model.make} ${model.model} · Editorial AAS ${aas.toFixed(1)}/10 (${grade}) · ${group}. ${summary}`;
  }
  const ranked = [...car.factors].sort((a, b) => b.score - a.score);
  const best = ranked[0];
  const weakest = ranked[ranked.length - 1];
  return `${car.year} ${model.make} ${model.model} · ${aasScore(car)}/10. ` +
    `${best.name} scores highest (${best.input}, ${best.weight}% weight). ` +
    `${weakest.name} scores lowest (${weakest.input}, ${weakest.weight}% weight). Based on demo estimates.`;
}

function scoreBreakdown(car) {
  return car.factors.map(f => `
    <div class="factor">
      <span>${f.name} · ${f.weight}%</span><strong>${f.score.toFixed(1)}/10</strong>
      <meter min="0" max="10" value="${f.score}" aria-label="${f.name}"></meter>
      <small>${escapeHtml(f.input)}</small>
    </div>`).join("");
}

function paintLogo(icon, first, second) {
  for (const [selector, car] of [[".blueArc", first], [".whiteArc", second]]) {
    const arc = icon.querySelector(selector);
    const score = car?.estimate?.aas ?? car?.aas;
    arc.style.opacity = Number.isFinite(score) ? 1 : 0;
    arc.style.strokeDashoffset = Number.isFinite(score) ? 100 - score * 10 : 100;
  }
  const primary = first?.estimate?.aas ?? first?.aas;
  icon.querySelector(".needle").style.transform = `rotate(${Number.isFinite(primary) ? 10 - 4 * primary : 0}deg)`;
}

// Use the painted SVG's target values, independent of the header's CSS transitions.
function updateTabIcon(icon) {
  const link = byId("tabIcon");
  const badge = icon.cloneNode(true);
  badge.setAttribute("width", "64");
  badge.setAttribute("height", "64");
  badge.setAttribute("viewBox", "-5 -5 110 110");
  const background = document.createElementNS(badge.namespaceURI, "rect");
  background.setAttribute("x", "-5");
  background.setAttribute("y", "-5");
  background.setAttribute("width", "110");
  background.setAttribute("height", "110");
  background.setAttribute("rx", "24");
  background.setAttribute("fill", "#0b1b36");
  badge.prepend(background);
  badge.querySelector(".blueArc").setAttribute("stroke-width", "8");
  badge.querySelector(".whiteArc").setAttribute("stroke-width", "5");
  const svg = new XMLSerializer().serializeToString(badge);
  const href = "data:image/svg+xml," + encodeURIComponent(svg);
  if (link.href !== href) link.href = href;
}

function refreshLogo() {
  const icon = els.brandHome.querySelector("svg");
  if (!els.pageCompare.hidden) {
    const a = getCompareSelection("A")?.variant;
    const b = getCompareSelection("B")?.variant;
    paintLogo(icon, a || b, a && b && a.id !== b.id ? b : null);
    els.brandHome.title = !evidence && a && b && a.id !== b.id
      ? `Blue · Car A ${aasScore(a)} / White · Car B ${aasScore(b)}` : "AutoAdvisor home";
  } else {
    paintLogo(icon, !els.pageHome.hidden && suggestions.length === 1 ? suggestions[0] : null);
    els.brandHome.title = "AutoAdvisor home";
  }
  updateTabIcon(icon);
}

function updateGauge(model) {
  refreshLogo();
  const dial = document.querySelector(".dial");
  const car = model && latestVariant(model);
  const name = car && `${car.year} ${model.make} ${model.model}`;
  const value = car?.estimate?.aas ?? car?.aas;
  const status = car?.estimate?.label || "Demo";
  dial.disabled = !car;
  dial.style.setProperty("--score", car ? value * 10 + "%" : "0%");
  document.getElementById("dialValue").textContent = car ? aasScore(car) : "—";
  dial.querySelector("strong").textContent = car ? "AAS " + (car.estimate?.grade ?? letterGrade(value)) : "AAS";
  document.getElementById("dialCaption").textContent = car
    ? `${name} · ${status} AAS. Tap for details.`
    : "Search for one model to see its score.";
  dial.setAttribute("aria-label", car ? `Open ${name}, ${status} AAS ${aasScore(car)} out of 10` : "No model selected");
  dial.onclick = car ? () => openCarModal(models.find(item => item.id === model.id), car.year) : null;
}

function aasPill(model, variant = null, label = "AAS") {
  const scoreCore = variant ? `${aasScore(variant)}/10 · ${variant.estimate?.grade ?? letterGrade(variant.aas)}` : "-";
  const scoreText = label ? `${label}: ${scoreCore}` : scoreCore;
  const yearAttr = variant ? ` data-aas-year="${variant.year}"` : "";
  return `
    <span class="aas-pill">
      ${scoreText}
      <button class="aas-button" type="button" data-aas-info="${model.id}"${yearAttr} aria-label="What is AAS for ${escapeHtml(model.make)} ${escapeHtml(model.model)}?">i</button>
    </span>
  `;
}

function getTags(model) {
  const car = latestVariant(model);
  const tags = [model.body];
  if ((car.reliabilityScore || 0) >= 9) tags.push("High reliability");
  if (avgMpg(car) >= 35) tags.push("Fuel saver");
  if (Math.min(...model.yearData.map(item => item.priceEstimateMin)) <= 18000) tags.push("Budget years");
  if (["Lexus", "Acura"].includes(model.make)) tags.push("Luxury");
  if (model.body === "Truck") tags.push("Utility");
  return [...new Set(tags)].slice(0, 3);
}

function getReasons(model, variant) {
  const reasons = [];
  if ((variant.reliabilityScore || 0) >= 8) reasons.push("Strong reliability score for a used-car shortlist.");
  if (avgMpg(variant) >= 34) reasons.push("Strong fuel economy for commuting and everyday driving.");
  if (model.body === "SUV") reasons.push("SUV body style gives more passenger and cargo flexibility.");
  if (model.body === "Truck") reasons.push("Truck body style gives better utility for hauling and work use.");
  if (variant.ratings?.performance >= 4) reasons.push("Higher performance rating than many practical commuter options.");
  if (variant.ratings?.resale >= 5) reasons.push("Strong resale value helps protect long-term ownership value.");
  if (variant.bestFor?.length) reasons.push(`Best fit labels: ${variant.bestFor.join(", ")}.`);
  if (!reasons.length) reasons.push(variant.notes || "Balanced option based on the available data.");
  return reasons.slice(0, 5);
}

function populateSelect(selectEl, values, label) {
  selectEl.innerHTML = `<option value="">${label}</option>`;
  values.forEach(value => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    selectEl.appendChild(option);
  });
}

function populateYearSelect(selectEl, years, label = "Select year") {
  selectEl.innerHTML = `<option value="">${label}</option>`;
  years.forEach(year => {
    const option = document.createElement("option");
    option.value = year;
    option.textContent = year;
    selectEl.appendChild(option);
  });
}

function populateControls() {
  populateSelect(els.makeSelect, [...new Set(models.map(model => model.make))].sort(), "All makes");
  const allYears = [...new Set(models.flatMap(model => model.yearData.map(item => item.year)))].sort((a, b) => b - a);
  populateYearSelect(els.yearSelect, allYears, "All years");
  populateSelect(els.bodySelect, [...new Set(models.map(model => model.body))].sort(), "All body types");

  const options = models
    .slice()
    .sort((a, b) => `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`))
    .map(model => `<option value="${model.id}">${escapeHtml(model.make)} ${escapeHtml(model.model)}</option>`)
    .join("");

  els.compareA.innerHTML = `<option value="">Select Car A</option>${options}`;
  els.compareB.innerHTML = `<option value="">Select Car B</option>${options}`;
  populateYearSelect(els.compareYearA, [], "Select year");
  populateYearSelect(els.compareYearB, [], "Select year");
  els.inventoryCount.textContent = models.length >= 100 ? "100+" : models.length;
  if (evidence && models.length >= 100) {
    els.inventoryCount.parentElement.replaceChildren("Compare editorial ratings, prices and fuel economy across ", els.inventoryCount, " models.");
    document.title = "AutoAdvisor | Compare 100+ car models";
  }

}

function applyFilters() {
  const sort = els.sortSelect.value;
  const filtered = searchModels(models, {
    query: els.searchInput.value, year: els.yearSelect.value,
    make: els.makeSelect.value, body: els.bodySelect.value,
    maxPrice: els.priceSelect.value, quick: activeQuickFilter, sort
  }, favorites);
  const sorted = sortModels(filtered, sort);
  suggestions = sorted.slice(0,5).map(latestVariant);
  renderCards(sorted);
}

function sortModels(list, sort) {
  const sorted = list.slice();
  const sorters = {
    preview: (a, b) => Number(!!b.base.pilot) - Number(!!a.base.pilot),
    recommended: (a, b) => Number(aasScore(latestVariant(b))) - Number(aasScore(latestVariant(a))),
    priceAsc: (a, b) => Math.min(...a.yearData.map(item => item.priceEstimateMin)) - Math.min(...b.yearData.map(item => item.priceEstimateMin)),
    priceDesc: (a, b) => latestVariant(b).priceEstimateMin - latestVariant(a).priceEstimateMin,
    mpgDesc: (a, b) => avgMpg(latestVariant(b)) - avgMpg(latestVariant(a)),
    reliabilityDesc: (a, b) => (latestVariant(b).reliabilityScore || 0) - (latestVariant(a).reliabilityScore || 0),
    yearDesc: (a, b) => latestVariant(b).year - latestVariant(a).year
  };
  sorted.sort(sorters[sort] || sorters.recommended);
  return sorted;
}

function renderCards(list) {
  updateGauge(list.length === 1 ? list[0] : null);
  els.status.textContent = `${list.length} model${list.length === 1 ? "" : "s"}`;
  els.cards.innerHTML = "";
  els.emptyState.hidden = list.length !== 0;

  list.forEach(model => {
    const latest = latestVariant(model);

    const card = document.createElement("article");
    card.className = "card car-card";
    card.dataset.id = model.id;
    card.dataset.year = latest.year;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `View details for ${model.make} ${model.model}`);
    card.innerHTML = `
      <div class="card-img-wrap studio-preview">
        <img src="${escapeHtml(model.imageUrl)}" alt="${escapeHtml(model.make)} ${escapeHtml(model.model)}" loading="lazy">
        <div class="score-tag">${aasPill(model, latest)}</div>
        <button class="favorite-btn ${favorites.has(model.id) ? "active" : ""}" type="button" data-favorite="${model.id}" aria-label="Save ${escapeHtml(model.make)} ${escapeHtml(model.model)} to favorites">♥</button>
      </div>
      <div class="card-body">
        <h3 class="car-title">${latest.year} ${escapeHtml(model.make)} ${escapeHtml(model.model)}</h3>
        <p class="price">${priceRange(latest)}</p>
        <div class="card-stats">
          <div><strong>${displayMpg(latest)}</strong><span>MPG city/hwy</span></div>
          ${evidence ? `<div><strong>${latest.engines.length}</strong><span>Engines</span></div>`
            : `<div><strong>${latest.reliabilityScore}/10</strong><span>Reliability</span></div>`}
          ${evidence ? `<div><strong>${latest.body}</strong><span>Body</span></div>` : `<div><strong>${latest.horsepower}</strong><span>Horsepower</span></div>`}
        </div>
      </div>
    `;
    els.cards.appendChild(card);
  });
}

function resetFilters() {
  els.searchInput.value = "";
  els.makeSelect.value = "";
  els.yearSelect.value = "";
  els.bodySelect.value = "";
  els.priceSelect.value = "";
  els.sortSelect.value = "recommended";
  activeQuickFilter = "";
  document.querySelectorAll(".chip-btn").forEach(button => button.classList.remove("active"));
  applyFilters();
}

function setPage(which) {
  byId("library").hidden = which !== "saved";
  byId("navSaved").classList.toggle("active",which === "saved");
  if (which === "saved") renderLibrary();
  els.pageHome.hidden = which !== "home";
  els.pageCompare.hidden = which !== "compare";
  els.pageAbout.hidden = which !== "about";
  els.navHome.classList.toggle("active", which === "home");
  els.navCompare.classList.toggle("active", which === "compare");
  els.navAbout.classList.toggle("active", which === "about");
  hideAasPopover();
  if (which === "compare") renderCompare();
  else refreshLogo();
  history.replaceState(null, "", `#${which}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

const returnFocus = new Map();

let backgroundY = 0;
function syncDialogState() {
  const locked = !els.carModal.hidden || !els.starterModal.hidden;
  const root = document.documentElement;
  if (locked && !root.classList.contains("dialog-open")) {
    backgroundY = window.scrollY;
    document.body.style.top = -backgroundY + "px";
    root.classList.add("dialog-open");
  } else if (!locked) {
    root.classList.remove("dialog-open");
    document.body.style.removeProperty("top");
    window.scrollTo({ top: backgroundY, behavior: "instant" });
  }
  document.querySelector("main").inert = locked;
  document.querySelector(".header").inert = locked;
  els.starterModal.inert = !els.carModal.hidden;
}

function showDialog(modal, focusTarget) {
  returnFocus.set(modal, document.activeElement);
  modal.hidden = false;
  syncDialogState();
  modal.querySelector(".modalCard").scrollTop = 0;
  focusTarget.focus({ preventScroll: true });
}

function hideDialog(modal) {
  if (modal.hidden) return;
  modal.hidden = true;
  syncDialogState();
  returnFocus.get(modal)?.focus({ preventScroll: true });
  returnFocus.delete(modal);
}

function openStarter() {
  showDialog(els.starterModal, els.qBudget);
}

function closeStarter() {
  hideDialog(els.starterModal);
}

function getRecommendation(model, answers) {
  const { budget, use, priority, body, reliability, space } = answers;
  const budgetRanges = {
    low: { min: 0, max: 20000, label: "under $20,000" },
    mid: { min: 20000, max: 30000, label: "$20,000–$30,000" },
    high: { min: 30000, max: Infinity, label: "$30,000+" }
  };

  let score = 0;
  const reasons = [];
  const range = budgetRanges[budget];
  const bodyText = (model.body || "").toLowerCase();
  const car = model.yearData.find(item =>
    item.priceEstimateMin <= range.max && item.priceEstimateMax >= range.min
  );
  if (!car) return null;
  const lowestPrice = car.priceEstimateMin;
  reasons.push("This year's estimated price range overlaps your budget.");

  if (body !== "any") {
    if (model.body === body) {
      score += 18;
      reasons.push(`Matches your ${body.toLowerCase()} body preference.`);
    } else {
      score -= 5;
    }
  }

  if (use === "commute") {
    if (["sedan", "hatchback", "coupe"].includes(bodyText)) score += 12;
    if (avgMpg(car) >= 32) {
      score += 16;
      reasons.push("Strong efficiency for daily driving.");
    }
  }
  if (use === "family") {
    if (["suv","minivan"].includes(bodyText)) {
      score += 24;
      reasons.push("This layout offers passenger and cargo flexibility.");
    }
    if (car.ratings?.comfort >= 4) score += 8;
  }
  if (use === "outdoors") {
    if (["suv", "truck"].includes(bodyText)) {
      score += 22;
      reasons.push("SUV/truck layout is better for outdoor or all-weather use.");
    }
    if (!evidence && ["Subaru", "Toyota"].includes(model.make)) score += 5;
  }
  if (use === "work") {
    if (bodyText === "truck") {
      score += 30;
      reasons.push("Truck body style is the strongest fit for work or hauling.");
    } else {
      score -= 7;
    }
  }
  if (use === "first") {
    if (lowestPrice <= 22000) score += 14;
    if ((car.reliabilityScore || 0) >= 8) score += 14;
    if (["Sedan", "Hatchback"].includes(model.body)) reasons.push("Smaller practical layout works well for a first car.");
  }

  if (priority === "mpg") {
    score += Math.min(20, Math.round(avgMpg(car) / 2));
    if (avgMpg(car) >= 34) reasons.push("Matches your fuel-efficiency priority.");
  }
  if (priority === "reliability") {
    score += (car.reliabilityScore || 0) * 2.4;
    if ((car.reliabilityScore || 0) >= 8) reasons.push("Matches your reliability priority.");
  }
  if (priority === "cheap") {
    const priceScore = Math.max(0, 22 - Math.round(lowestPrice / 1400));
    score += priceScore;
    if (lowestPrice <= 18000) reasons.push("Has lower-priced used years in the dataset.");
  }
  if (priority === "space") {
    if (["suv", "truck"].includes(bodyText)) {
      score += 18;
      reasons.push("Matches your space priority.");
    }
  }
  if (priority === "performance") {
    score += (car.ratings?.performance || 0) * 4;
    if ((car.ratings?.performance || 0) >= 4) reasons.push("Stronger performance rating than many practical choices.");
  }
  if (priority === "safety") {
    score += (car.ratings?.safety || 0) * 4;
    if ((car.ratings?.safety || 0) >= 4) reasons.push("High sample safety score in the demo.");
  }

  if (reliability === "high") {
    score += (car.reliabilityScore || 0) * 1.7;
    if ((car.reliabilityScore || 0) >= 8) reasons.push("Good fit for a buyer who cares heavily about reliability.");
  }
  if (space === "high" && ["SUV", "Minivan", "Truck"].includes(model.body)) {
    score += 12;
    reasons.push("Better fit for extra passenger or cargo room.");
  }

  if (Number.isFinite(car.aas)) score += car.aas * 3;
  return { model, car, score: Math.max(0, Math.round(score)), reasons: [...new Set(reasons)].slice(0, 4) };
}

function recommendCars() {
  const answers = {
    budget: els.qBudget.value,
    use: els.qUse.value,
    priority: els.qPriority.value,
    body: els.qBody.value,
    reliability: els.qReliability.value,
    space: els.qSpace.value
  };

  if (!answers.budget || !answers.use || !answers.priority) {
    els.starterResults.innerHTML = `<div class="card">Answer the first 3 questions before running the recommendation.</div>`;
    return;
  }

  const top = models
    .map(model => getRecommendation(model, answers))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (!top.length) {
    els.starterResults.textContent = "No estimated prices overlap this budget.";
    return;
  }
  els.starterResults.innerHTML = top.map(({ model, car, score, reasons }, index) => `
    <article class="card car-card recommend-card" data-year="${car.year}" data-id="${model.id}" tabindex="0" role="button" aria-label="Open ${escapeHtml(model.make)} ${escapeHtml(model.model)} details">
      <div class="recommend-image-block">
        <img src="${escapeHtml(model.imageUrl)}" alt="${escapeHtml(model.make)} ${escapeHtml(model.model)}" loading="lazy">
        <p class="image-year-note compact">${imageCaption(model)}</p>
      </div>
      <div>
        <p class="match-score">#${index + 1} match • Match score: ${score}</p>
        <h3>${car.year} ${escapeHtml(model.make)} ${escapeHtml(model.model)}</h3>
        <p class="compare-note">Est. ${priceRange(car)} • ${escapeHtml(model.body)} • ${aasPill(model, car)}</p>
        <ul class="reason-list">${reasons.map(reason => `<li>${escapeHtml(reason)}</li>`).join("")}</ul>
      </div>
    </article>
  `).join("");
}

function openCarModal(model, selectedYear = null) {
  hideAasPopover();
  activeModalModelId = model.id;
  renderCarModalDetails(model, selectedYear || latestVariant(model).year);
  showDialog(els.carModal, els.carModalClose);
}

function renderCarModalDetails(model, selectedYear) {
  const car = variantForYear(model, selectedYear);
  hideAasPopover();
  remember(car);
  byId("quickFacts").hidden = false;
  byId("quickFacts").innerHTML = car.evidence ? ownershipContext(car) : quickFacts(car);
  if (car.evidence) bindPlanner(car);
  if (location.hash.startsWith("#car/")) history.replaceState(null,"",vehicleLink(car));
  const emblem = els.carModalTitle.querySelector("svg") || els.brandHome.querySelector("svg").cloneNode(true);
  paintLogo(emblem, car);
  updateTabIcon(emblem);
  els.carModalTitle.replaceChildren(emblem, `${model.make} ${model.model}`);
  document.querySelector(".modal-note").textContent = imageCaption(model);
  els.carModalImg.src = model.imageUrl;
  els.carModalImg.alt = `${model.make} ${model.model}`;
  els.carModalScore.innerHTML = `
    <div class="score-card">
      <div class="year-picker-row">
        <label>
          <span>Model year</span>
          <select id="modalYearSelect" aria-label="Select model year for ${escapeHtml(model.make)} ${escapeHtml(model.model)}">
            ${model.yearData.map(item => `<option value="${item.year}" ${item.year === car.year ? "selected" : ""}>${item.year}</option>`).join("")}
          </select>
        </label>
      </div>
      <div class="large-score">${aasPill(model, car, "AAS")}</div>

      ${car.estimate ? `<div class="editorial-review">
        <small>Editorial review · ${escapeHtml(car.estimate.group)} · ${escapeHtml(car.engines[0][0])}</small>
        <p>${escapeHtml(car.estimate.summary)}</p>
        <details class="breakdown">
        <summary>What shapes this score?</summary>
        ${car.estimate.factors.map(f => `<div class="factor">
          <span>${f.name}</span><strong>${f.score===null ? "—" : f.score.toFixed(1)+"/10"}</strong>
          ${f.score===null ? "" : `<meter min="0" max="10" value="${f.score}" aria-label="${f.name}"></meter>`}
          <small>${escapeHtml(f.input)}</small></div>`).join("")}
        <p>Ownership ratings are estimates. Safety ratings cover tested configurations only.</p>
        ${car.engines.length>1 ? `<h4>By engine</h4>${car.estimates.map((e,i)=>`<div class="factor"><span>${escapeHtml(car.engines[i][0])}</span><strong>${e.aas.toFixed(1)} · ${e.grade}</strong></div>`).join("")}` : ""}
      </details></div>` : ""}
      ${sourcePanel(car)}
      ${car.evidence ? "" : `<details class="breakdown">
        <summary>What shapes this score?</summary>
        ${scoreBreakdown(car)}
      </details>
      <p>Demo estimates only. Safety is a sample rating. Verify specs and crash tests for this year and trim.</p>`}
      <button class="btn" id="copyCar" type="button">Copy link</button>
      <input hidden readonly id="linkFallback" aria-label="Vehicle link">
      <a class="btn" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent([car.year, model.make, model.model, "for sale near me"].join(" "))}">Search Google for listings ↗</a>
    </div>
  `;
  byId("copyCar").onclick = async event => {
    const button = event.currentTarget;
    const fallback = byId("linkFallback");
    try {
      await navigator.clipboard.writeText(vehicleLink(car));
      button.textContent = "Link copied";
    } catch {
      fallback.value = vehicleLink(car);
      fallback.hidden = false;
      fallback.select();
    }
  };
  els.carModalFacts.innerHTML = `
    ${factItem("Selected year", car.year)}
    ${factItem("Estimated price", priceRange(car))}
    ${factItem("Body style", car.body)}
    ${factItem("MPG", `${displayMpg(car)} ${car.mpgCity || car.mpgHwy ? "city/hwy" : ""}`)}
    ${car.evidence ? "" : factItem("Horsepower", `${car.horsepower || "—"} hp`)}
    ${factItem("Engine shown", car.engines[0][0])}
    ${factItem("Transmission", car.engines[0][2])}
    ${car.evidence ? "" : factItem("Demo reliability", car.reliabilityScore + "/10") + factItem("Demo maintenance", car.maintenanceCost)}
    ${factItem("Favorite", favorites.has(model.id) ? "Saved" : "Not saved")}
  `;

  if (car.evidence) return;
  const ratings = {
    Comfort: car.ratings?.comfort ?? 3,
    Performance: car.ratings?.performance ?? 3,
    Longevity: car.ratings?.longevity ?? 3,
    Safety: car.ratings?.safety ?? 3,
    Value: car.ratings?.value ?? 3,
    Resale: car.ratings?.resale ?? 3
  };
  els.carModalRatings.innerHTML = Object.entries(ratings)
    .map(([label, value]) => ratingRow(label, value))
    .join("");

  els.carModalReasons.innerHTML = getReasons(model, car)
    .map(reason => `<li>${escapeHtml(reason)}</li>`)
    .join("");

  els.carModalLists.innerHTML = `
    ${listBlock("Pros", car.pros)}
    ${listBlock("Cons", car.cons)}
    ${listBlock("Common things to check", car.commonIssues)}
    ${listBlock("Years to consider", car.yearsToConsider)}
    ${listBlock("Years to avoid", car.yearsToAvoid)}
  `;
}

function factItem(label, value) {
  return `<div><strong>${escapeHtml(label)}</strong>${escapeHtml(value)}</div>`;
}

function listBlock(title, items = []) {
  if (!items.length) return "";
  return `
    <div>
      <h4>${escapeHtml(title)}</h4>
      <ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </div>
  `;
}

function closeCarModal() {
  if (location.hash.startsWith("#car/")) history.replaceState(null,"","#home");
  hideDialog(els.carModal);
  refreshLogo();
  activeModalModelId = "";
  hideAasPopover();
}

function ratingRow(label, value) {
  const safeValue = Math.max(0, Math.min(5, Number(value) || 0));
  const rounded = Math.round(safeValue);
  const stars = "★".repeat(rounded) + "☆".repeat(5 - rounded);
  return `
    <div class="rating-row">
      <span>${escapeHtml(label)}</span>
      <div class="rating-bar" aria-hidden="true"><span style="width:${safeValue * 20}%"></span></div>
      <strong class="rating-stars" aria-label="${safeValue} out of 5">${stars}</strong>
    </div>
  `;
}

function updateCompareYearSelect(slot) {
  const modelSelect = slot === "A" ? els.compareA : els.compareB;
  const yearSelect = slot === "A" ? els.compareYearA : els.compareYearB;
  const model = models.find(item => item.id === modelSelect.value);
  if (!model) {
    populateYearSelect(yearSelect, [], "Select year");
    return;
  }
  const years = model.yearData.map(item => item.year);
  populateYearSelect(yearSelect, years, "Select year");
  yearSelect.value = String(years[0]);
}

function getCompareSelection(slot) {
  const modelSelect = slot === "A" ? els.compareA : els.compareB;
  const yearSelect = slot === "A" ? els.compareYearA : els.compareYearB;
  const model = models.find(item => item.id === modelSelect.value);
  if (!model) return null;
  const variant = variantForYear(model, yearSelect.value || latestVariant(model).year);
  return { model, variant };
}

function renderCompare() {
  refreshLogo();
  const first = getCompareSelection("A");
  const second = getCompareSelection("B");

  if (!first || !second) {
    els.compareSummary.innerHTML = "Pick two car models and a year for each one. The table will highlight differences and ties.";
    els.compareGrid.innerHTML = "";
    return;
  }

  const a = first.variant;
  const b = second.variant;

  if (first.model.id === second.model.id && a.year === b.year) {
    els.compareSummary.innerHTML = "You selected the same model year twice. Choose a different model or different year for a better comparison.";
    els.compareGrid.innerHTML = compareCard(first.model, a, b);
    return;
  }

  els.compareSummary.innerHTML = comparisonSummary(a,b);
  els.compareGrid.innerHTML = `${compareCard(first.model, a, b)}${compareCard(second.model, b, a)}`;
}

function compareCard(model, car, other) {
  const wins = {
    price: (car.priceEstimateMin || car.price) < (other.priceEstimateMin || other.price),
    mpg: avgMpg(car) > avgMpg(other),
    reliability: (car.reliabilityScore || 0) > (other.reliabilityScore || 0),
    aas: !car.estimate && Number(aasScore(car)) > Number(aasScore(other)),
    lifespan: car.mileageLife && other.mileageLife && car.mileageLife > other.mileageLife
  };
  return `
    <article class="card car-card compare-card" data-id="${model.id}" data-year="${car.year}" tabindex="0" role="button" aria-label="Open details for ${escapeHtml(model.make)} ${escapeHtml(model.model)}">
      <img class="compare-img" src="${escapeHtml(model.imageUrl)}" alt="${escapeHtml(model.make)} ${escapeHtml(model.model)}" loading="lazy">
      <p class="image-year-note">${imageCaption(model)}</p>
      <div class="card-body">
        <h2>${escapeHtml(model.make)} ${escapeHtml(model.model)}</h2>
        <p class="compare-note">${car.year} · View vehicle details →</p>
        <div class="compare-table">
          ${compareRow("AAS", `${aasScore(car)}/10`, wins.aas, true, model, car)}
          ${compareRow("Estimated price", priceRange(car), wins.price)}
          ${compareRow("Body", car.body, false)}
          ${compareRow("MPG city/hwy", displayMpg(car), wins.mpg)}
          ${compareRow("Engine shown", car.engines[0][0], false)}
          ${compareRow("Transmission", car.engines[0][2], false)}
          ${compareRow("Class median life", classLife(car) + " years", false)}
          ${evidence ? "" : compareRow("Demo reliability", car.reliabilityScore + "/10", wins.reliability)}
          ${evidence ? compareRow("Fuel record", car.evidence.fuel.configuration, false) : compareRow("Best for", (car.bestFor || []).slice(0, 2).join(", "), false)}
        </div>
      </div>
    </article>
  `;
}

function compareRow(label, value, isWinner, hasAas = false, model = null, variant = null) {
  const displayValue = hasAas && model && variant ? aasPill(model, variant, "") : escapeHtml(value);
  return `
    <div>
      <span>${escapeHtml(label)}</span>
      <strong class="${isWinner ? "win" : ""}">${displayValue}</strong>
    </div>
  `;
}

function toggleFavorite(id, year) {
  if (favorites.has(id)) favorites.delete(id);
  else { favorites.add(id); savedYears[id] = Number(year); }
  if (!byId("library").hidden) renderLibrary();
  saveFavorites();
  applyFilters();
  renderCompare();
}

function handleCardOpen(event) {
  const favoriteButton = event.target.closest("[data-favorite]");
  if (favoriteButton) {
    event.stopPropagation();
    toggleFavorite(favoriteButton.dataset.favorite, favoriteButton.closest(".car-card").dataset.year);
    return;
  }

  const aasButton = event.target.closest("[data-aas-info]");
  if (aasButton) {
    event.stopPropagation();
    const year = aasButton.dataset.aasYear ? Number(aasButton.dataset.aasYear) : null;
    showAasPopover(aasButton.dataset.aasInfo, aasButton, year);
    return;
  }

  const card = event.target.closest(".car-card");
  if (!card) return;
  const model = models.find(item => item.id === card.dataset.id);
  const year = card.dataset.year ? Number(card.dataset.year) : null;
  if (model) openCarModal(model, year);
}

function handleCardKey(event) {
  if (event.target.closest("[data-aas-info]") || event.target.closest("[data-favorite]")) return;
  if (event.key !== "Enter" && event.key !== " ") return;
  const card = event.target.closest(".car-card");
  if (!card) return;
  event.preventDefault();
  const model = models.find(item => item.id === card.dataset.id);
  const year = card.dataset.year ? Number(card.dataset.year) : null;
  if (model) openCarModal(model, year);
}

function showAasPopover(modelId, button, year = null) {
  const model = models.find(item => item.id === modelId);
  if (!model) return;
  const variant = year ? variantForYear(model, year) : null;
  const key = `${modelId}-${year || "model"}`;
  if (!els.aasPopover.hidden && els.aasPopover.dataset.key === key) {
    hideAasPopover();
    return;
  }
  els.aasPopover.textContent = aasDescription(model, variant);
  els.aasPopover.dataset.key = key;
  els.aasPopover.hidden = false;

  const rect = button.getBoundingClientRect();
  const maxLeft = window.innerWidth - 340;
  els.aasPopover.style.left = `${Math.max(12, Math.min(rect.left, maxLeft))}px`;
  els.aasPopover.style.top = `${Math.min(window.innerHeight - els.aasPopover.offsetHeight - 12, rect.bottom + 10)}px`;
}

function hideAasPopover() {
  els.aasPopover.hidden = true;
  els.aasPopover.removeAttribute("data-key");
}

function bindEvents() {







  document.getElementById("scoreGuide").addEventListener("click", () => setPage("about"));
  document.getElementById("lookup").addEventListener("submit", event => {
    event.preventDefault();
    applyFilters();
    els.inventorySection.scrollIntoView();
  });
  [els.searchInput, els.makeSelect, els.yearSelect, els.bodySelect, els.priceSelect, els.sortSelect]
    .forEach(input => input.addEventListener("input", applyFilters));

  els.resetBtn.addEventListener("click", resetFilters);
  els.emptyResetBtn.addEventListener("click", resetFilters);

  document.querySelectorAll(".chip-btn").forEach(button => {
    button.addEventListener("click", () => {
      const nextFilter = button.dataset.filter;
      activeQuickFilter = activeQuickFilter === nextFilter ? "" : nextFilter;
      document.querySelectorAll(".chip-btn").forEach(chip => chip.classList.toggle("active", chip.dataset.filter === activeQuickFilter));
      applyFilters();
    });
  });

  [els.cards, els.compareGrid, els.starterResults].forEach(area => {
    area.addEventListener("click", handleCardOpen);
    area.addEventListener("keydown", handleCardKey);
  });

  document.addEventListener("click", event => {
    if (!event.target.closest("[data-aas-info]") && !event.target.closest("#aasPopover")) hideAasPopover();
  });
  document.addEventListener("scroll", hideAasPopover, { passive: true, capture: true });
  window.addEventListener("resize", hideAasPopover);

  els.starterBtn.addEventListener("click", openStarter);
  els.starterClose.addEventListener("click", closeStarter);
  els.starterRun.addEventListener("click", recommendCars);
  els.starterModal.addEventListener("click", event => {
    if (event.target === els.starterModal) closeStarter();
  });

  els.carModalClose.addEventListener("click", closeCarModal);
  els.carModal.addEventListener("click", event => {
    if (event.target.closest("[data-aas-info]")) handleCardOpen(event);
    if (event.target === els.carModal) closeCarModal();
  });
  els.carModal.addEventListener("change", event => {
    if (event.target.id !== "modalYearSelect") return;
    const model = models.find(item => item.id === activeModalModelId);
    if (model) renderCarModalDetails(model, Number(event.target.value));
  });

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (!els.aasPopover.hidden) hideAasPopover();
    else if (!els.carModal.hidden) closeCarModal();
    else closeStarter();
  });

  els.navHome.addEventListener("click", event => { event.preventDefault(); setPage("home"); });
  els.navCompare.addEventListener("click", event => { event.preventDefault(); setPage("compare"); });
  els.navAbout.addEventListener("click", event => { event.preventDefault(); setPage("about"); });
  els.brandHome.addEventListener("click", () => setPage("home"));

  els.compareA.addEventListener("change", () => { updateCompareYearSelect("A"); renderCompare(); });
  els.compareB.addEventListener("change", () => { updateCompareYearSelect("B"); renderCompare(); });
  els.compareYearA.addEventListener("change", renderCompare);
  els.compareYearB.addEventListener("change", renderCompare);
}

function showImageDisclosure() {
  // Older preview pages may already include a hidden disclosure.
  const existing = byId("imageDisclosure");
  if (existing) {
    existing.hidden = false;
    return;
  }
  const heading = els.pageAbout?.querySelector(".about-card:last-child h3");
  if (!heading) return;
  const note = document.createElement("p");
  note.id = "imageDisclosure";
  note.textContent = "All vehicle images are AI-generated studio illustrations. Each model uses one image across years. Check the year shown in vehicle details and confirm the actual trim, color and equipment with the seller.";
  heading.after(note);
}

async function init() {
  try {
    const response = await fetch("./data/cars.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Could not load car data.");
    rawCars = await response.json();
    if (new URLSearchParams(location.search).get("pilot") !== "0") {
      const batch = await fetch("./data/pilot.json", { cache: "no-cache" });
      if (!batch.ok) throw new Error("Could not load pilot models.");
      const additions = await batch.json();
      rawCars = importPilot(rawCars, additions);
      els.sortSelect.add(new Option("New cars first", "preview"), 0);
      els.sortSelect.value = "preview";
      document.querySelector(".notice").textContent =
        "Demo estimates only. Budget filters use starting prices. New models share sample safety, reliability and maintenance ratings.";
      if (new URLSearchParams(location.search).get("demo") !== "1") {
        const sources = await fetch("./data/evidence.json", { cache: "no-cache" });
        if (!sources.ok) throw new Error("Could not load source records.");
        evidence = await sources.json();
        const editorial = await fetch("./data/editorial.json", {cache:"no-cache"});
        if (!editorial.ok) throw new Error("Could not load editorial reviews.");
        profiles = await editorial.json();
        try {
          const snapshot = await fetch("./data/reports.json", { cache: "no-cache" });
          if (snapshot.ok) reports = await snapshot.json();
        } catch (error) {
          console.warn("Safety report snapshot unavailable", error);
        }
        configureResearchView(evidence);
      } else {
        document.querySelector(".notice").insertAdjacentHTML("beforeend", ' <a href="?pilot=1">Return to sourced records</a>');
      }
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip-btn";
      chip.dataset.filter = "pilot";
      chip.textContent = "New models";
      document.querySelector(".quick-filters").prepend(chip);
      for (const body of ["Convertible","Minivan"]) els.qBody.add(new Option(body,body));
    }
    const years = await fetch("./data/years.json", { cache: "no-cache" });
    if (!years.ok) throw new Error("Could not load vehicle configurations.");
    configurations = await years.json();
    showImageDisclosure();
    // The studio images replace photos at the same paths. Refresh cached thumbnails.
    models = buildModels(rawCars.map(car => ({ ...car, imageUrl: car.imageUrl + "?v=studio1" })));
    populateControls();
    bindEvents();
    bindExtras();
    applyFilters();
    const page = location.hash.replace("#", "");
    if (["home", "compare", "about", "saved"].includes(page)) setPage(page);
    else if (page.startsWith("car/")) handleLink();
    else setPage("home");
  } catch (error) {
    els.status.textContent = "Could not load vehicle data.";
    els.cards.innerHTML = `<div class="card">${escapeHtml(error.message)}</div>`;
  }
}

init();
