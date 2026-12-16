const test = require('node:test');
const assert = require('node:assert/strict');
const {planOwnership} = require('./ownership');
const {models} = require('./data/reports.json');
const years = require('./data/years.json');

test('Budget weights fuel consumption by distance, separates reserves and scales with time', () => {
  const plan = {annualMiles:10000,cityShare:50,gasPrice:4,serviceRate:10.1,reserve:50,years:3};
  const result = planOwnership(plan,20,40);
  assert.equal(Math.round(result.fuel),1500);
  assert.equal(result.service,1010);
  assert.equal(result.repairs,600);
  assert.equal(result.annual,3110);
  assert.equal(result.monthly,3110/12);
  assert.equal(result.total,9330);
  assert.equal(result.miles,30000);
  assert.equal(planOwnership({...plan,cityShare:0},20,40).fuel,1000);
  assert.equal(planOwnership({...plan,cityShare:100},20,40).fuel,2000);
});

test('Every catalog year has a separate snapshot with bounded topic counts', () => {
  assert.deepEqual(Object.keys(models).sort(),Object.keys(years).sort());
  for (const [id,rows] of Object.entries(models)) {
    assert.deepEqual(Object.keys(rows),Object.keys(years[id]));
    for (const {complaints, recalls, topics} of Object.values(rows)) {
      assert.ok([complaints,recalls].every(n=>Number.isInteger(n)&&n>=0));
      assert.ok(topics.length<=3);
      for (const [,n] of topics) assert.ok(n>0 && n<=complaints);
    }
  }
});
