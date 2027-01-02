// Automatic tests: the spec's worked examples, with the spec's fixed test prices.
// Run with:  node --test tests/*.test.js
// Covers all twelve examples, including every "after flipping a switch" figure.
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

// ---------------- Milestone 3: hard cases ----------------

test("example 3: US, Shafi'i, cash $10,000 and long-term funds $100,000", () => {
  const input = { country: "US", school: "shafii", prices: US, entries: { cash: 10000, sharesLong: 100000 } };
  const r = compute(RULES, input);
  assert.equal(r.counted, 40000);
  assert.equal(r.zakat, 1000.0);
  assert.equal(flipped(input, "longTermShares", "p25"), 875.0);
  assert.equal(flipped(input, "longTermShares", "full"), 2750.0);
});

test("example 4: US, Shafi'i, age 40, cash $15,000 and 401(k) $200,000, tax 20%, penalty 10%", () => {
  const input = {
    country: "US", school: "shafii", prices: US,
    entries: { cash: 15000, usAccounts: [{ balance: 200000, open: false }], taxPct: 20, penaltyPct: 10 }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 75000);
  assert.equal(r.zakat, 1875.0);
  assert.equal(flipped(input, "usRetirementLocked", "nothing"), 375.0);
  assert.equal(flipped(input, "usRetirementLocked", "minusTaxPenalty"), 3875.0);
  assert.equal(flipped(input, "usRetirementLocked", "full"), 5375.0);
});

test("example 5: US, Shafi'i, employer shares", () => {
  const input = {
    country: "US", school: "shafii", prices: US,
    entries: { cash: 8000, empVested: 40000, empUnvested: 60000, sharePlanCash: 3000, optionsGain: 10000 }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 23000);
  assert.equal(r.zakat, 575.0);
  assert.equal(flipped(input, "vestedShares", "full"), 1275.0);
  assert.equal(flipped(input, "stockOptions", "gain"), 825.0);
});

test("example 6: US, Shafi'i, cash $60,000 and a mortgage", () => {
  const input = {
    country: "US", school: "shafii", prices: US,
    entries: { cash: 60000, loans: [{ label: "Mortgage", capital12: 7200, monthPayment: 1800, balance: 250000 }] }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 52800);
  assert.equal(r.zakat, 1320.0);
  assert.equal(flipped(input, "longTermDebt", "nothing"), 1500.0);
  assert.equal(flipped(input, "longTermDebt", "oneMonth"), 1455.0);
  assert.equal(flipped(input, "longTermDebt", "fullBalance"), 0.0);
});

test("example 8: UK, Shafi'i, ISA, pension pot, final salary pension and car finance", () => {
  const input = {
    country: "UK", school: "shafii", prices: UK,
    entries: {
      cash: 12000, sharesLong: 30000, ukPots: [{ balance: 80000, open: false }], ukFinalSalary: 50000,
      loans: [{ label: "Car finance", capital12: 3000 }]
    }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 36500);
  assert.equal(r.zakat, 912.5);
  assert.equal(flipped(input, "ukPotLocked", "nothing"), 412.5);
});

test("example 10: US, Shafi'i, age 45, everything together", () => {
  const input = {
    country: "US", school: "shafii", prices: US,
    entries: {
      cash: 30000, goldGrams: 50, jewGoldGrams: 80, jewGoldKarat: 22, sharesLong: 150000, sharesTrading: 10000,
      empVested: 50000, empUnvested: 100000, usAccounts: [{ balance: 300000, open: false }], crypto: 5000, bills: 2000,
      loans: [{ label: "Mortgage", capital12: 9600 }, { label: "Car finance", capital12: 4800 }]
    }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 185600);
  assert.equal(r.zakat, 4640.0);
});

test("example 11: US, Shafi'i, age 62, 401(k) $200,000 that can be withdrawn, tax 20%", () => {
  const input = {
    country: "US", school: "shafii", prices: US,
    entries: { cash: 15000, usAccounts: [{ balance: 200000, open: true }], taxPct: 20 }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 75000);
  assert.equal(r.zakat, 1875.0);
  assert.equal(flipped(input, "usRetirementOpen", "minusTax"), 4375.0);
  assert.equal(flipped(input, "usRetirementOpen", "full"), 5375.0);
  const ids = RULES.rules.usRetirementOpen.options.map((o) => o.id);
  assert.ok(!ids.includes("nothing"), "'nothing until withdrawable' is not offered at 59½ or older");
});

test("example 12: UK, Shafi'i, pension pot £80,000 that can be accessed", () => {
  const input = { country: "UK", school: "shafii", prices: UK, entries: { cash: 12000, ukPots: [{ balance: 80000, open: true }] } };
  const r = compute(RULES, input);
  assert.equal(r.counted, 32000);
  assert.equal(r.zakat, 800.0);
  assert.equal(flipped(input, "ukPotOpen", "p40"), 1100.0);
  assert.equal(flipped(input, "ukPotOpen", "full"), 2300.0);
  const ids = RULES.rules.ukPotOpen.options.map((o) => o.id);
  assert.ok(!ids.includes("nothing"), "'nothing until received' is not offered once the pot can be accessed");
});

test("long-term shares start at 30% in the US and 25% in the UK, and the visitor's own percentage works", () => {
  assert.equal(compute(RULES, { country: "US", school: "none", prices: US, entries: { sharesLong: 100000 } }).counted, 30000);
  assert.equal(compute(RULES, { country: "UK", school: "none", prices: UK, entries: { sharesLong: 100000 } }).counted, 25000);
  const own = { country: "US", school: "none", prices: US, choices: { longTermShares: "own" }, entries: { sharesLong: 100000, sharesOwnPct: 42 } };
  assert.equal(compute(RULES, own).counted, 42000);
});

test("every rule has a starting choice that exists, and every disputed rule has a source link", () => {
  for (const [id, rule] of Object.entries(RULES.rules)) {
    for (const country of ["US", "UK"]) for (const s of RULES.schools) {
      const start = require("../assets/engine.js").startChoice(RULES, id, s.id, country);
      assert.ok(rule.options.some((o) => o.id === start), id + " starting choice " + start);
    }
    if (rule.disputed) assert.ok(rule.sources.length > 0 && rule.sources.every((x) => /^https:\/\//.test(x.url)), id + " sources");
  }
});

// ---------------- Added opinions (approved 2 January 2027) ----------------

test("example 14: Roth IRA before 59½, contributions only", () => {
  const input = {
    country: "US", school: "none", prices: US,
    entries: { cash: 15000, usAccounts: [{ balance: 100000, open: false, roth: true, contributions: 60000 }] }
  };
  assert.equal(compute(RULES, input).zakat, 1125.0); // starting choice, 30% of the balance
  assert.equal(flipped(input, "usRothLocked", "contributions"), 1875.0); // 15,000 + 60,000
  assert.equal(flipped(input, "usRothLocked", "nothing"), 375.0);
  assert.equal(flipped(input, "usRothLocked", "full"), 2875.0);
  // a non-Roth account is untouched by the Roth switch
  const plain = { ...input, entries: { cash: 15000, usAccounts: [{ balance: 100000, open: false }] }, choices: { usRothLocked: "contributions" } };
  assert.equal(compute(RULES, plain).zakat, 1125.0);
  // contributions can never count for more than the balance
  const over = { ...input, entries: { cash: 15000, usAccounts: [{ balance: 100000, open: false, roth: true, contributions: 250000 }] }, choices: { usRothLocked: "contributions" } };
  assert.equal(compute(RULES, over).zakat, 2875.0);
});

test("example 15: reliable money owed, Maliki one year on receipt", () => {
  const input = { country: "US", school: "none", prices: US, entries: { cash: 20000, owedReliable: 5000 } };
  assert.equal(compute(RULES, input).zakat, 625.0); // counted now
  assert.equal(flipped(input, "owedReliable", "oneYear"), 500.0); // nothing now, one year's zakat on receipt
  assert.equal(flipped(input, "owedReliable", "onReceipt"), 500.0);
});
