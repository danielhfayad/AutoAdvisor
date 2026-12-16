const test = require('node:test');
const assert = require('node:assert/strict');
const {mergeReviewed} = require('./scripts/import_reliability');
const {estimateAAS} = require('./scoring');
const evidence = require('./data/evidence.json');
const car = require('./data/cars.json').find(c=>c.model==="Accord");
const fixture = {modelId:"honda-accord",year:2017,metric:"unscheduled_repairs",vehicles:500,
  vehicleYears:1000,repairs:150,score:8.2,verified:true,source:"https://example.org/synthetic",
  mileageBand:"10–30k mi",ageBand:"1–3 years",period:"2018–19",method:"test only",reuse:"fixture",reviewedBy:"test"};
test("reviewed import feeds later years without overwriting original files",()=>{
  const original=structuredClone(evidence);
  delete original[car.id].reliabilityHistory;
  const next=mergeReviewed(original,[fixture]);
  assert.equal(original[car.id].reliabilityHistory,undefined);
  const result=estimateAAS({...car,modelId:fixture.modelId},next[car.id],next[car.id].reliabilityHistory,require("./data/editorial.json")[fixture.modelId],30);
  assert.equal(result.factors[0].score,8.2);
  assert.match(result.basis,/Carried forward · 2017/);
  assert.equal(next[car.id].safety.length,original[car.id].safety.length);
});
test("inspection counts and incomplete or duplicate records cannot enter through the importer",()=>{
  for (const change of [{metric:"inspection"},{verified:false},{source:""},{reuse:""},{year:2099},
    {vehicleYears:0},{repairs:-1},{modelId:"honda"},{score:11}])
    assert.throws(()=>mergeReviewed(evidence,[{...fixture,...change}]));
  assert.throws(()=>mergeReviewed(evidence,[fixture,fixture]),/Duplicate/);
  assert.throws(()=>mergeReviewed(evidence,require("./research/inspections.json")));
});
