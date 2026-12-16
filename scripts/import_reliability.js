// Import independently reviewed, already normalized scores. No conversion of proxies.
const fs = require("node:fs");
const path = require("node:path");
const catalog = [...require("../data/cars.json"), ...require("../data/pilot.json")];
const years = require("../data/years.json");
const slug = s => s.toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
const models = new Map(catalog.map(c => [slug(c.make)+"-"+slug(c.model), c.id]));
const text = v => typeof v === "string" && v.trim().length > 0;

function mergeReviewed(evidence, rows) {
  if (!Array.isArray(rows) || !rows.length) throw Error("Expected a nonempty JSON array");
  const out = structuredClone(evidence);
  for (const row of rows) {
    const {modelId,year,score,source,metric,vehicles,vehicleYears,repairs,
      mileageBand,ageBand,period,method,reuse,reviewedBy,verified} = row;
    const id = models.get(modelId);
    if (!id || !Number.isInteger(year) || !years[id][year] || !out[id])
      throw Error("Unknown model or year");
    if (metric !== "unscheduled_repairs" || verified !== true ||
        !Number.isInteger(vehicles) || vehicles < 1 || !Number.isFinite(vehicleYears) || vehicleYears <= 0 ||
        !Number.isInteger(repairs) || repairs < 0 || !Number.isFinite(score) || score <= 0 || score > 10 ||
        ![source,mileageBand,ageBand,period,method,reuse,reviewedBy].every(text) ||
        new URL(source).protocol !== "https:") throw Error("Incomplete repair evidence for "+modelId+" "+year);
    const history = out[id].reliabilityHistory ??= [];
    if (history.some(r=>r.year===year)) throw Error("Duplicate year for "+modelId);
    history.push({modelId,year,score,source,metric,vehicles,vehicleYears,repairs,
      mileageBand,ageBand,period,method,reuse,reviewedBy,verified});
  }
  return out;
}

if (require.main === module) {
  const file = path.join(__dirname,"../data/evidence.json");
  const rows = JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
  const next = mergeReviewed(JSON.parse(fs.readFileSync(file,"utf8")),rows);
  if (process.argv[3] === "--apply") {
    fs.writeFileSync(file+".tmp",JSON.stringify(next,null,2)+"\n",{flag:"wx"});
    fs.renameSync(file+".tmp",file);
    console.log("Imported",rows.length,"reviewed rows");
  } else console.log("Validated",rows.length,"rows. No files changed.");
}
module.exports = {mergeReviewed};
