const test = require("node:test");
const assert = require("node:assert/strict");
const search = require("./search");
const models = [{
  id: "honda-cr-v", make: "Honda", model: "CR-V", body: "SUV", base: {},
  yearData: [
    { year: 2024, priceEstimateMin: 26000, reliabilityScore: 9 },
    { year: 2021, priceEstimateMin: 18000, reliabilityScore: 7 }
  ]
}];

test("matches unordered terms, year and hyphen variants", () => {
  assert.equal(search(models, {query:"crv 2021 HONDA"})[0].yearData[0].year, 2021);
});
test("does not borrow a lower price from another year", () => {
  assert.deepEqual(search(models, {year:"2024", maxPrice:"18000"}), []);
  assert.equal(search(models, {maxPrice:"18000"})[0].yearData[0].year, 2021);
});
test("quick filters and budget must match the same year", () => {
  assert.deepEqual(search(models, {quick:"reliable", maxPrice:18000}), []);
});
test("cheapest first preserves original order for future searches", () => {
  assert.equal(search(models, {sort:"priceAsc"})[0].yearData[0].year, 2021);
  assert.equal(search(models, {})[0].yearData[0].year, 2024);
});
test("favorites respect additional filters", () => {
  const saved = new Set(["honda-cr-v"]);
  assert.equal(search(models, {quick:"favorites"}, saved).length, 1);
  assert.deepEqual(search(models, {quick:"favorites",body:"Sedan"}, saved), []);
});

test("year prefixes narrow suggestions alongside model names", () => {
  assert.equal(search(models,{query:"202 hon"}).length,1);
  assert.equal(search(models,{query:"201 hon"}).length,0);
});
