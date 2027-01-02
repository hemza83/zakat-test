// Automatic tests: the spec's worked examples, with the spec's fixed test prices.
// Run with:  node --test tests/*.test.js
// Covers every worked example, including every "after flipping a switch" figure.
// Rewritten 2 January 2027 after the opinions research: options removed, new starting choices, UK nisab weights.
const test = require("node:test");
const assert = require("node:assert/strict");
const RULES = require("../assets/rules.js");
const { compute, alternatives } = require("../assets/engine.js");

const US = { gold: 140, silver: 2.0 };
const UK = { gold: 110, silver: 1.6 };

const zakat = (input) => compute(RULES, input).zakat;
const flipped = (input, rule, option) =>
  zakat({ ...input, choices: { ...(input.choices || {}), [rule]: option } });

const start = (id, school, country) => require("../assets/engine.js").startChoice(RULES, id, school, country);

test("test prices give the nisab figures: US 85 g and 595 g, UK 87.48 g and 612.36 g", () => {
  const us = compute(RULES, { country: "US", school: "none", prices: US, entries: {} });
  assert.equal(us.goldNisab, 11900);
  assert.equal(us.silverNisab, 1190);
  const uk = compute(RULES, { country: "UK", school: "none", prices: UK, entries: {} });
  assert.equal(uk.goldNisab, 9622.8);
  assert.equal(uk.silverNisab, 979.78);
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
  assert.equal(r.nisabChoice, "gold");
  assert.equal(r.zakat, 0);
  assert.equal(flipped(input, "nisab", "silver"), 125.0);
  assert.equal(alternatives(RULES, input, "nisab").find((o) => o.id === "silver").difference, 125.0);
});

test("example 3: US, Shafi'i, cash $10,000 and long-term funds $100,000", () => {
  const input = { country: "US", school: "shafii", prices: US, entries: { cash: 10000, sharesLong: 100000 } };
  const r = compute(RULES, input);
  assert.equal(r.counted, 35000);
  assert.equal(r.zakat, 875.0);
  assert.equal(zakat({ ...input, choices: { longTermShares: "own" }, entries: { ...input.entries, sharesOwnPct: 30 } }), 1000.0);
  assert.equal(flipped(input, "longTermShares", "dividends"), 0); // $10,000 counted, under the gold nisab
  assert.equal(zakat({ ...input, choices: { longTermShares: "dividends", nisab: "silver" } }), 250.0);
});

test("example 4: US, Shafi'i, age 40, cash $15,000 and 401(k) $200,000, tax 20%, penalty 10%", () => {
  const input = {
    country: "US", school: "shafii", prices: US,
    entries: { cash: 15000, usAccounts: [{ balance: 200000, open: false }], taxPct: 20, penaltyPct: 10 }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 155000);
  assert.equal(r.zakat, 3875.0);
  assert.equal(flipped(input, "usRetirementLocked", "share"), 1625.0); // 25% until the fund's figure is typed
  assert.equal(zakat({ ...input, choices: { usRetirementLocked: "share" }, entries: { ...input.entries, retirementSharePct: 8 } }), 775.0);
  assert.equal(flipped(input, "usRetirementLocked", "nothing"), 375.0);
  assert.equal(flipped(input, "usRetirementLocked", "full"), 5375.0);
});

test("example 5: US, Shafi'i, employer shares", () => {
  const input = {
    country: "US", school: "shafii", prices: US,
    entries: { cash: 8000, empVested: 40000, empUnvested: 60000, sharePlanCash: 3000, optionsGain: 10000 }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 21000); // 8,000 + 25% of 40,000 + 3,000
  assert.equal(r.zakat, 525.0);
  assert.equal(zakat({ ...input, choices: { longTermShares: "own" }, entries: { ...input.entries, sharesOwnPct: 50 } }), 775.0);
});

test("example 6: cash $60,000 and a mortgage, by school and country", () => {
  const entries = { cash: 60000, loans: [{ label: "Mortgage", capital12: 7200, monthPayment: 1800 }] };
  const shafii = { country: "US", school: "shafii", prices: US, entries };
  assert.equal(zakat(shafii), 1500.0); // Shafi'i: nothing taken off
  assert.equal(flipped(shafii, "longTermDebt", "oneMonth"), 1455.0);
  assert.equal(flipped(shafii, "longTermDebt", "twelveMonths"), 1320.0);
  assert.equal(zakat({ ...shafii, school: "none" }), 1455.0); // US: one month's payment
  assert.equal(zakat({ ...shafii, school: "none", country: "UK", prices: UK }), 1320.0); // UK: 12 months of capital
});

test("example 7: UK, Hanafi, silver nisab, cash £6,000 and 100 g of 22 karat jewellery", () => {
  const input = { country: "UK", school: "hanafi", prices: UK, entries: { cash: 6000, jewGoldGrams: 100, jewGoldKarat: 22 } };
  const r = compute(RULES, input);
  assert.equal(r.nisabChoice, "silver");
  assert.equal(r.counted, 16083.33);
  assert.equal(r.zakat, 402.08);
  assert.equal(flipped(input, "jewellery", "exempt"), 150.0);
});

test("example 8: UK, no school, ISA, pension pot, final salary pension and car finance", () => {
  const input = {
    country: "UK", school: "none", prices: UK,
    entries: {
      cash: 12000, sharesLong: 30000, ukPots: [{ balance: 80000, open: false }], ukFinalSalary: 50000,
      loans: [{ label: "Car finance", capital12: 3000, monthPayment: 400 }]
    }
  };
  const r = compute(RULES, input);
  assert.equal(r.nisabChoice, "silver");
  assert.equal(r.counted, 36500);
  assert.equal(r.zakat, 912.5);
  assert.equal(flipped(input, "ukPotLocked", "nothing"), 412.5);
  assert.equal(flipped(input, "longTermDebt", "oneMonth"), 977.5);
  assert.equal(flipped(input, "longTermDebt", "nothing"), 987.5);
});

test("example 9: US, Shafi'i, solar year, mixed items", () => {
  const input = {
    country: "US", school: "shafii", prices: US, choices: { year: "solar" },
    entries: {
      cash: 25000, crypto: 10000, owedReliable: 5000, owedDoubtful: 2000, bills: 1500,
      loans: [{ label: "Student loan", capital12: 2400, monthPayment: 250 }]
    }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 40000); // Shafi'i: bills and loans are not taken off
  assert.equal(r.zakat, 1030.8);
  assert.equal(flipped(input, "year", "lunar"), 1000.0);
  assert.equal(zakat({ ...input, choices: { year: "lunar", bills: "deduct" } }), 962.5);
});

test("example 10: US, Shafi'i, age 45, everything together", () => {
  const input = {
    country: "US", school: "shafii", prices: US,
    entries: {
      cash: 30000, goldGrams: 50, jewGoldGrams: 80, jewGoldKarat: 22, sharesLong: 150000, sharesTrading: 10000,
      empVested: 50000, empUnvested: 100000, usAccounts: [{ balance: 300000, open: false }], taxPct: 20, penaltyPct: 10,
      crypto: 5000, bills: 2000,
      loans: [{ label: "Mortgage", capital12: 9600, monthPayment: 2000 }, { label: "Car finance", capital12: 4800, monthPayment: 500 }]
    }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 312000);
  assert.equal(r.zakat, 7800.0);
});

test("example 11: US, Shafi'i, age 62, 401(k) $200,000 that can be withdrawn, tax 20%", () => {
  const input = {
    country: "US", school: "shafii", prices: US,
    entries: { cash: 15000, usAccounts: [{ balance: 200000, open: true }], taxPct: 20 }
  };
  const r = compute(RULES, input);
  assert.equal(r.counted, 175000);
  assert.equal(r.zakat, 4375.0);
  assert.equal(flipped(input, "usRetirementOpen", "share"), 1625.0);
  assert.equal(flipped(input, "usRetirementOpen", "full"), 5375.0);
  assert.ok(!RULES.rules.usRetirementOpen.options.some((o) => o.id === "nothing"), "'nothing until withdrawable' is not offered at 59½ or older");
});

test("example 12: UK, Shafi'i, pension pot £80,000 that can be accessed", () => {
  const input = { country: "UK", school: "shafii", prices: UK, entries: { cash: 12000, ukPots: [{ balance: 80000, open: true }] } };
  const r = compute(RULES, input);
  assert.equal(r.counted, 32000);
  assert.equal(r.zakat, 800.0);
  assert.equal(flipped(input, "ukPotOpen", "full"), 2300.0);
  assert.ok(!RULES.rules.ukPotOpen.options.some((o) => o.id === "nothing"), "'nothing until received' is not offered once the pot can be accessed");
});

test("example 14: Roth IRA before 59½", () => {
  const input = {
    country: "US", school: "none", prices: US,
    entries: { cash: 15000, usAccounts: [{ balance: 100000, open: false, roth: true, contributions: 60000 }], taxPct: 20, penaltyPct: 10 }
  };
  assert.equal(zakat(input), 2125.0); // balance minus tax and penalty
  assert.equal(flipped(input, "usRothLocked", "contributions"), 1875.0);
  assert.equal(flipped(input, "usRothLocked", "share"), 1000.0);
  assert.equal(flipped(input, "usRothLocked", "nothing"), 375.0);
  assert.equal(flipped(input, "usRothLocked", "full"), 2875.0);
  // a non-Roth account is untouched by the Roth switch
  const plain = { ...input, entries: { ...input.entries, usAccounts: [{ balance: 100000, open: false }] }, choices: { usRothLocked: "contributions" } };
  assert.equal(zakat(plain), 2125.0);
  // contributions can never count for more than the balance
  const over = { ...input, entries: { ...input.entries, usAccounts: [{ balance: 100000, open: false, roth: true, contributions: 250000 }] }, choices: { usRothLocked: "contributions" } };
  assert.equal(zakat(over), 2875.0);
});

test("example 15: reliable money owed", () => {
  const input = { country: "US", school: "none", prices: US, entries: { cash: 20000, owedReliable: 5000 } };
  assert.equal(zakat(input), 625.0); // counted now
  assert.equal(flipped(input, "owedReliable", "oneYear"), 500.0);
  assert.equal(flipped(input, "owedReliable", "onReceipt"), 500.0);
  assert.equal(zakat({ ...input, school: "hanbali" }), 500.0); // Hanbali starts on "when received"
});

test("starting choices follow the school first, then the country", () => {
  const want = {
    jewellery: { US: { none: "exempt", hanafi: "count", maliki: "exempt", shafii: "exempt", hanbali: "exempt" }, UK: { none: "count", hanafi: "count", maliki: "exempt", shafii: "exempt", hanbali: "exempt" } },
    nisab: { US: { none: "gold", hanafi: "silver", maliki: "gold", shafii: "gold", hanbali: "gold" }, UK: { none: "silver", hanafi: "silver", maliki: "silver", shafii: "silver", hanbali: "silver" } },
    longTermDebt: { US: { none: "oneMonth", hanafi: "oneMonth", maliki: "oneMonth", shafii: "nothing", hanbali: "oneMonth" }, UK: { none: "twelveMonths", hanafi: "twelveMonths", maliki: "twelveMonths", shafii: "nothing", hanbali: "twelveMonths" } },
    bills: { US: { none: "deduct", shafii: "keep", hanafi: "deduct" }, UK: { none: "deduct", shafii: "keep" } },
    owedReliable: { US: { none: "now", hanafi: "onReceipt", hanbali: "onReceipt", shafii: "now", maliki: "now" }, UK: { none: "now", hanafi: "onReceipt" } },
    longTermShares: { US: { none: "p25" }, UK: { none: "p25" } },
    usRetirementLocked: { US: { none: "minusTaxPenalty" } }, usRothLocked: { US: { none: "minusTaxPenalty" } }, usRetirementOpen: { US: { none: "minusTax" } },
    ukPotLocked: { UK: { none: "p25" } }, ukPotOpen: { UK: { none: "p25" } }, year: { US: { none: "lunar" }, UK: { none: "lunar" } }
  };
  for (const [id, byCountry] of Object.entries(want))
    for (const [country, bySchool] of Object.entries(byCountry))
      for (const [school, option] of Object.entries(bySchool))
        assert.equal(start(id, school, country), option, [id, country, school].join(" "));
});

test("the options that failed the research are gone", () => {
  const ids = (rule) => RULES.rules[rule].options.map((o) => o.id);
  assert.deepEqual(ids("longTermDebt"), ["oneMonth", "twelveMonths", "nothing"]);
  assert.deepEqual(ids("longTermShares"), ["p25", "dividends", "own"]);
  assert.deepEqual(ids("ukPotLocked"), ["p25", "nothing"]);
  assert.deepEqual(ids("ukPotOpen"), ["p25", "full"]);
  for (const rule of ["vestedShares", "sharePlanCash", "stockOptions"]) {
    assert.equal(RULES.rules[rule].options.length, 1, rule);
    assert.equal(RULES.rules[rule].disputed, false, rule);
  }
  assert.equal(RULES.label, "Based on scholarly opinions");
});

test("debts larger than wealth give zero, never a negative figure", () => {
  const r = compute(RULES, { country: "US", school: "none", prices: US, entries: { cash: 1000, bills: 5000 } });
  assert.equal(r.counted, 0);
  assert.equal(r.zakat, 0);
});

test("every rule has a starting choice that exists, and every option of a disputed rule names who holds it and links to it", () => {
  for (const [id, rule] of Object.entries(RULES.rules)) {
    for (const country of ["US", "UK"]) for (const s of RULES.schools)
      assert.ok(rule.options.some((o) => o.id === start(id, s.id, country)), id + " starting choice");
    if (rule.disputed) {
      assert.ok(rule.options.length > 1, id + " has a real choice");
      for (const o of rule.options) assert.ok(o.heldBy && /^https:\/\//.test(o.link), id + " " + o.id);
    }
  }
});

test("example 18: UK pension pot by what it holds (NZF table), 25% when not known", () => {
  const make = (pot) => ({ country: "UK", school: "none", prices: UK, entries: { cash: 12000, ukPots: [{ balance: 80000, open: false, ...pot }] } });
  assert.equal(zakat(make({})), 800.0); // 25%
  assert.equal(zakat(make({ fund: "shares" })), 840.0); // 27%
  assert.equal(zakat(make({ fund: "shariah" })), 820.0); // 26%
  assert.equal(zakat(make({ fund: "mixed" })), 1300.0); // 50%
  assert.equal(zakat(make({ fund: "property" })), 600.0); // 15%
  assert.equal(zakat(make({ fund: "bonds" })), 2300.0); // 100%
  assert.equal(zakat(make({ fund: "own", ownPct: 40 })), 1100.0);
  assert.equal(zakat(make({ fund: "mixed", open: true })), 1300.0); // same once the pot can be accessed
  assert.equal(flipped(make({ fund: "mixed" }), "ukPotLocked", "nothing"), 300.0);
  // two pots, each with its own fund type
  const two = make({}); two.entries.ukPots = [{ balance: 80000, open: false, fund: "mixed" }, { balance: 20000, open: false }];
  assert.equal(zakat(two), 1425.0); // 12,000 + 40,000 + 5,000
});
