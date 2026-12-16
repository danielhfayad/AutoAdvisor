const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const search=require("./search");
const models=require("./data/cars.json");
const batch=require("./data/pilot.json");
test("pilot adds 69 illustrated models without mutating the catalog",()=>{
  const combined=search.importPilot(models,batch);
  assert.equal(combined.length,105);
  assert.equal(models.length,36);
  assert.equal(new Set(combined.map(c=>c.imageUrl)).size,105);
  for(const car of batch){
    assert.equal(car.hasRealPhoto,false);
    assert.ok(fs.existsSync(car.imageUrl));
    assert.equal(car.imageModelYear,2025);
  }
});
test("pilot rejects duplicates and inverted price ranges",()=>{
  assert.throws(()=>search.importPilot(models,[...batch,batch[0]]),/Duplicate/);
  assert.throws(()=>search.importPilot(models,[{...batch[0],priceEstimateMax:1}]),/Invalid/);
});
test("new models support year, luxury, and compact model searches",()=>{
  const variants=batch.map(c=>({...c,base:c,yearData:[c]}));
  const matches=search(variants,{query:"2025 C300",quick:"luxury"});
  assert.deepEqual(matches.map(c=>c.model),["C 300"]);
  assert.equal(search(variants,{query:"2024 C300"}).length,0);
  assert.equal(search(variants,{quick:"pilot"}).length,69);
});

test("each model has its own studio WebP and representative year", () => {
  const images = new Set();
  for (const car of [...models, ...batch]) {
    assert.equal(car.imageStyle, "AI studio render", car.id);
    assert.equal(car.hasRealPhoto, false, car.id);
    assert.equal(car.imageModelYear, car.year, car.id);
    const bytes = fs.readFileSync(car.imageUrl);
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", car.id);
    const hash = require("node:crypto").createHash("sha256").update(bytes).digest("hex");
    assert.ok(!images.has(hash), "Duplicate image for " + car.id);
    images.add(hash);
  }
});

const evidence = require("./data/evidence.json");
const { researchVariant, calculateAAS } = require("./scoring");
test("research records match all 105 years without borrowing demo scores", () => {
  const all = [...models, ...batch];
  assert.equal(new Set(all.map(c => c.id)).size, 105);
  assert.equal(Object.keys(evidence).length, all.length);
  for (const car of all) {
    const record = evidence[car.id];
    const result = researchVariant(car, record, car.id.replace(/-\d{4}$/, ""));
    assert.equal(result.year, record.year);
    assert.equal(result.aas, null);
    assert.equal(result.reliabilityScore, null);
    assert.throws(() => calculateAAS(result), RangeError);
    assert.ok(record.fuel.configuration);
    if (record.fuel.source === "NRCan") {
      assert.deepEqual(record.fuel.litres.map(n => Math.round(235.214583 / n)),
        [result.mpgCity, result.mpgHwy]);
    } else assert.ok(Number.isInteger(record.fuel.id));
    for (const s of record.safety) {
      assert.ok(s.description.startsWith(car.year + " "));
      assert.ok(Number.isInteger(s.id));
    }
  }
});
test("research rejects year mismatches and invalid star ratings", () => {
  const car = models[0], entry = evidence[car.id];
  assert.throws(() => researchVariant(car, {...entry, year: 1999}), /Invalid/);
  assert.throws(() => researchVariant(car, {...entry, safety:[{stars:0}]}), /Invalid/);
});

const years = require("./data/years.json");
test("all models have supported year options and matching fuel figures", () => {
  for (const car of [...models,...batch]) {
    const records = years[car.id];
    assert.ok(records[car.year] && Object.keys(records).length >= 2, car.id);
    for (const [year, options] of Object.entries(records)) {
      assert.ok(year >= 2015 && year <= 2026 && options.length);
      for (const [engine, name, transmission, city, highway, source] of options) {
        assert.ok(engine && name && transmission && city > 0 && highway > 0 && source);
        if (typeof source === "string" && /^20/.test(source)) assert.equal(source, year);
      }
    }
  }
});
test("Accord V6 ends after 2017 and similar model names stay separate", () => {
  const accord = years["honda-accord-2021"];
  for (const [year, options] of Object.entries(accord)) {
    assert.equal(options.some(row => row[0].includes("V6")), year <= 2017);
  }
  assert.equal(accord[2018].filter(row => row[0].includes("turbo")).length, 2);
  assert.ok(Object.values(years["mazda-cx-5-2021"]).flat().every(row => !row[1].includes("CX-50")));
  assert.equal(years["toyota-corolla-cross-2025"][2016],undefined);
  assert.equal(years["kia-forte-2021"][2026],undefined);
});
