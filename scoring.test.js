const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateAAS, aasWeights } = require("./scoring");
const cars = require("./data/cars.json");
const sample = { reliabilityScore:8, ratings:{safety:4}, maintenanceCost:"Medium",
  mpgCity:20, mpgHwy:30, priceEstimateMin:20000, priceEstimateMax:40000 };

test("weights sum to 100 and half points round up", () => {
  assert.equal(Object.values(aasWeights).reduce((a,b)=>a+b),100);
  // 3.2 + 1.5 + 1 + 0.75 = 6.45
  assert.equal(calculateAAS(sample).aas,6.9);
});
test("legacy grades have no effect", () => {
  for (const car of cars) assert.equal(calculateAAS(car).aas,calculateAAS({...car,aas:0}).aas);
});
test("lower costs and better efficiency improve the grade", () => {
  for (const change of [{maintenanceCost:"Low"}, {mpgCity:30}, {priceEstimateMax:20000}])
    assert.ok(calculateAAS({...sample,...change}).aas > calculateAAS(sample).aas);
});
test("missing safety is rejected and extreme inputs are bounded", () => {
  assert.throws(()=>calculateAAS({...sample,ratings:{}}),RangeError);
  const {factors}=calculateAAS({...sample,mpgCity:110,priceEstimateMax:150000});
  assert.deepEqual(factors.slice(-2).map(f=>f.score),[10,0]);
});

test("letter grades follow rounded score boundaries", () => {
  const {letterGrade} = require("./scoring");
  assert.deepEqual([10,9.7,9.6,9,8.7,8,7,6,5.9].map(letterGrade),
    ["A+","A+","A","A−","B+","B−","C−","D−","F"]);
});

const {estimateAAS: rate, editorialGrade, classBenchmarks, editorialWeights} = require("./scoring");
const profiles = require("./data/editorial.json");
const estimateAAS = (car,record,history) => rate(car,{...record,fuel:{engine:"test",city:25,hwy:35}},history,profiles["honda-accord"],30);
test("preview uses the most recent verified record at or before the model year", () => {
  const variant = {...sample,modelId:"example",year:2023};
  const record = {year:2023,safety:[{stars:5}]};
  const entry = {modelId:"example",source:"test survey",verified:true,year:2021,score:8.4};
  const history = [entry,{...entry,year:2020,score:6},{...entry,year:2024,score:10},
    {...entry,year:2023,score:2,modelId:"other"},{...entry,year:2022,verified:false},
    {...entry,year:2022,source:""},{...entry,year:2022,score:11}];
  const estimate = estimateAAS(variant,record,history);
  assert.match(estimate.basis,/2021/);
  assert.equal(estimate.factors[0].score,8.4);
  assert.equal(estimate.factors[3].score,10);
  assert.match(estimateAAS(variant,record,[...history,{...entry,year:2023}]).basis,/Same year/);
  assert.equal(estimateAAS(variant,record,[]).label,"Editorial");
  assert.equal(estimateAAS({...variant,year:2019},record,history).factors[3].score,null);
});

test("editorial grade boundaries include D and F with no floor",()=>{
  assert.deepEqual([9.5,9,8.5,8,7.5,7,6,5,4.9].map(editorialGrade),
    ["A+","A","A−","B+","B","B−","C","D","F"]);
  assert.equal(Object.values(editorialWeights).reduce((a,b)=>a+b),100);
});

test("all 105 profiles score every engine and only use unambiguous same-year tests",()=>{
  const catalog = [...cars,...require("./data/pilot.json")];
  const years = require("./data/years.json"), sources = require("./data/evidence.json");
  const medians = classBenchmarks(catalog,years,profiles);
  assert.equal(new Set(Object.values(profiles).map(p=>p.summary)).size,105);
  let count=0;
  for (const car of catalog) {
    const modelId=car.id.replace(/-\d{4}$/,""), profile=profiles[modelId];
    const original=sources[car.id];
    for (const [key,engines] of Object.entries(years[car.id])) {
      const year=Number(key);
      for (const [engine,,,city,hwy] of engines) {
        const result=rate({modelId,year},{...original,fuel:{engine,city,hwy}},[],profile,medians[profile.group+year]);
        assert.ok(result.aas>=0 && result.aas<=10);
        assert.equal(result.factors[3].score!==null,year===original.year && new Set(original.safety.map(s=>s.stars)).size===1);
        count++;
      }
    }
  }
  assert.equal(count,1912);
});

test("missing safety rescales remaining weights, price and model age alone cannot change grades",()=>{
  const profile={reliability:8,longevity:8,upkeep:8,driving:8,comfort:8,value:8};
  const record={fuel:{engine:"test",city:20,hwy:30},safety:[],year:2025};
  for(const year of [2015,2025]) {
    const result=rate({modelId:"test",year,price:year===2025?99000:5000},record,[],profile,25);
    assert.equal(result.aas,8);
  }
});
