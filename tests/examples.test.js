// Automatic tests: the spec's worked examples, with the spec's fixed test prices.
// Run with:  node --test tests/*.test.js
// Milestone 2 covers examples 1, 2, 7 and 9, including every "after flipping a switch" figure.
const test = require("node:test");
const assert = require("node:assert/strict");
const RULES = require("../assets/rules.js");
const { compute, alternatives } = require("../assets/engine.js");

const US = { gold: 140, silver: 2.0 };
const UK = { gold: 110, silver: 1.6 };

const zakat = (input) => compute(RULES, input).zakat;
const flipped = (input, rule, option) =>
  zakat({ ...input, choices: { ...(input.choices || {}), [rule]: option } });

test("test prices give the spec's nisab figures", () => {
  const us = compute(RULES, { country: "US", school: "none", prices: US, entries: {} });
  assert.equal(us.goldNisab, 11900);
  assert.equal(us.silverNisab, 1190);
  const uk = compute(RULES, { country: "UK", school: "none", prices: UK, entries: {} });
  assert.equal(uk.goldNisab, 9350);
  assert.equal(uk.silverNisab, 952);
});

test("example 1: US, no school, gold nisab, cash $20,000 and 500 g silver coins", () => {
  const input = { country: "US", school: "none", prices: US, entries: { cash: 20000, silverGrams: 500 } };
  const r = compute(RULES, input);
  assert.equal(r.nisabChoice, "gold");
  assert.equal(r.counted, 21000);
  assert.equal(r.zakat, 525.0);
});

test("example 2: US, Shafi'i, cash $5,000", () => {
  const input = { country: "US", school: "shafii", prices: US, entries: { cash: 5000 } };
  const r = compute(RULES, input);
  assert.equal(r.counted, 5000);
  assert.equal(r.nisabChoice, "gold");
  assert.equal(r.zakat, 0);
  assert.equal(flipped(input, "nisab", "silver"), 125.0);
  const alt = alternatives(RULES, input, "nisab").find((o) => o.id === "silver");
  assert.equal(alt.difference, 125.0);
});

test("example 7: UK, Hanafi, silver nisab, cash £6,000 and 100 g of 22 karat jewellery", () => {
  const input = { country: "UK", school: "hanafi", prices: UK, entries: { cash: 6000, jewGoldGrams: 100, jewGoldKarat: 22 } };
  const r = compute(RULES, input);
  assert.equal(r.nisabChoice, "silver");
  assert.equal(r.counted, 16083.33);
  assert.equal(r.zakat, 402.08);
  assert.equal(flipped(input, "jewellery", "exempt"), 150.0);
});

test("example 9: US, Shafi'i, solar year, mixed items", () => {
  const input = {
    country: "US", school: "shafii", prices: US, choices: { year: "solar" },
    entries: {
      cash: 25000, crypto: 10000, owedReliable: 5000, owedDoubtful: 2000, bills: 1500,
      loans: [{ label: "Student loan", capital12: 2400 }]
    }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 36100);
  assert.equal(r.zakat, 930.3);
  assert.equal(flipped(input, "year", "lunar"), 902.5);
});

test("starting choices follow the school, as the spec says", () => {
  const e = { cash: 20000, jewGoldGrams: 10, jewGoldKarat: 24 };
  for (const school of ["maliki", "shafii", "hanbali"]) {
    const r = compute(RULES, { school, prices: US, entries: e });
    assert.equal(r.counted, 20000, school + " exempts worn jewellery");
    assert.equal(r.nisabChoice, "gold");
  }
  for (const school of ["none", "hanafi"]) {
    assert.equal(compute(RULES, { school, prices: US, entries: e }).counted, 21400, school + " counts worn jewellery");
  }
  assert.equal(compute(RULES, { school: "hanafi", prices: US, entries: e }).nisabChoice, "silver");
});

test("debts larger than wealth give zero, never a negative figure", () => {
  const r = compute(RULES, { school: "none", prices: US, entries: { cash: 1000, bills: 5000 } });
  assert.equal(r.counted, 0);
  assert.equal(r.zakat, 0);
});
