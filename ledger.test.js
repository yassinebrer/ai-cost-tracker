const test = require('node:test');
const assert = require('node:assert/strict');
const {summarize,csvText} = require('./ledger');
const rows = [
  {provider:'A',service:'API',date:'2024-02-29',cents:10},
  {provider:'A',service:'API',date:'2024-02-29',cents:20},
  {provider:'B',service:'API',date:'2024-02-01',cents:40},
  {provider:'C',service:'API',date:'2024-03-01',cents:100}
];
test('monthly totals, leap days and provider ranking',()=>{
  const summary = summarize(rows,'2024-02');
  assert.equal(summary.total,70);
  assert.equal(summary.days.length,29);
  assert.equal(summary.days[28],30);
  assert.deepEqual(summary.providers,[['B',40],['A',30]]);
});
test('empty month',()=>{
  const summary = summarize(rows,'2025-02');
  assert.equal(summary.days.length,28);
  assert.equal(summary.total,0);
});
test('CSV escapes quotes, commas and formula prefixes',()=>{
  const csv = csvText([{...rows[0],provider:'A,"B"',service:'=1+1'}]);
  assert.equal(csv.split('\r\n')[1],`2024-02-29,"A,""B""","'=1+1",0.10`);
});
