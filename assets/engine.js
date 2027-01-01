// The sums. No screen code here, so the same file runs in the browser and in the automatic tests.
// Every rule it applies is read from rules.js.
(function (root) {
  function num(v) {
    var n = typeof v === "number" ? v : parseFloat(String(v == null ? "" : v).replace(/[,\s$\u00a3]/g, ""));
    return isFinite(n) && n > 0 ? n : 0;
  }
  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  // The starting choice of a rule for a school.
  function startChoice(RULES, ruleId, school) {
    var s = RULES.rules[ruleId].start;
    if (typeof s === "string") return s;
    return s[school] || s.none;
  }
  // The choice in force: the visitor's own, or the starting choice.
  function choiceOf(RULES, input, ruleId) {
    var picked = input.choices && input.choices[ruleId];
    var rule = RULES.rules[ruleId];
    if (picked && rule.options.some(function (o) { return o.id === picked; })) return picked;
    return startChoice(RULES, ruleId, input.school || "none");
  }

  // input: { country, school, prices:{gold,silver}, entries:{...}, choices:{ruleId:optionId} }
  function compute(RULES, input) {
    var e = input.entries || {};
    var gold = num(input.prices && input.prices.gold);
    var silver = num(input.prices && input.prices.silver);
    var N = RULES.numbers;
    var c = function (id) { return choiceOf(RULES, input, id); };
    var lines = [];
    function add(ruleId, label, amount, working, sign) {
      lines.push({ rule: ruleId, label: label, amount: round2(amount) * (sign || 1), working: working || "" });
    }

    if (num(e.cash)) add("cash", "Cash", num(e.cash), "Counted in full");

    if (num(e.goldGrams)) add("bars", "Gold bars and coins", num(e.goldGrams) * gold, num(e.goldGrams) + " g \u00d7 gold price");
    if (num(e.silverGrams)) add("bars", "Silver bars and coins", num(e.silverGrams) * silver, num(e.silverGrams) + " g \u00d7 silver price");

    var jewCounted = c("jewellery") === "count";
    if (num(e.jewGoldGrams)) {
      var karat = num(e.jewGoldKarat) || 24;
      var pure = num(e.jewGoldGrams) * karat / 24;
      add("jewellery", "Gold jewellery you wear", jewCounted ? pure * gold : 0,
        jewCounted ? num(e.jewGoldGrams) + " g \u00d7 " + karat + " \u00f7 24 = " + round2(pure) + " g pure gold" : "Exempt under the opinion chosen");
    }
    if (num(e.jewSilverGrams)) {
      var fine = num(e.jewSilverFineness) || 1;
      var pureS = num(e.jewSilverGrams) * fine;
      add("jewellery", "Silver jewellery you wear", jewCounted ? pureS * silver : 0,
        jewCounted ? num(e.jewSilverGrams) + " g \u00d7 " + round2(fine * 100) + "% = " + round2(pureS) + " g pure silver" : "Exempt under the opinion chosen");
    }

    if (num(e.crypto)) add("crypto", "Crypto coins", num(e.crypto), "Full market value");

    if (num(e.owedReliable)) {
      var now = c("owedReliable") === "now";
      add("owedReliable", "Reliable money owed to you", now ? num(e.owedReliable) : 0, now ? "Counted now" : "Counted when received");
    }
    if (num(e.owedDoubtful)) add("owedDoubtful", "Doubtful money owed to you", 0, "Left out. Pay when it is received");

    if (num(e.bills)) {
      var off = c("bills") === "deduct";
      add("bills", "Bills already due", off ? num(e.bills) : 0, off ? "Taken off" : "Not taken off", -1);
    }

    (e.loans || []).forEach(function (loan) {
      var cap12 = num(loan.capital12), month = num(loan.monthPayment), bal = num(loan.balance);
      if (!cap12 && !month && !bal) return;
      var how = c("longTermDebt"), amt = 0, why = "";
      if (how === "twelveMonths") { amt = cap12; why = "Capital due in the next 12 months"; }
      else if (how === "oneMonth") { amt = month; why = "One month\u2019s payment"; }
      else if (how === "fullBalance") { amt = bal; why = "Full balance"; }
      else { why = "Nothing taken off"; }
      add("longTermDebt", loan.label || "Loan", amt, why, -1);
    });

    var net = 0;
    lines.forEach(function (l) { net += l.amount; });
    net = round2(Math.max(0, net));

    var goldNisab = round2(N.goldNisabGrams * gold);
    var silverNisab = round2(N.silverNisabGrams * silver);
    var nisabChoice = c("nisab");
    var nisab = nisabChoice === "silver" ? silverNisab : goldNisab;
    var yearChoice = c("year");
    var rate = yearChoice === "solar" ? N.solarRate : N.lunarRate;
    var pricesOk = gold > 0 && silver > 0;
    var above = pricesOk && net >= nisab && net > 0;
    var zakat = above ? round2(net * rate) : 0;

    return {
      lines: lines, counted: net, goldNisab: goldNisab, silverNisab: silverNisab,
      nisabChoice: nisabChoice, nisab: nisab, yearChoice: yearChoice, rate: rate,
      aboveNisab: above, pricesOk: pricesOk, zakat: zakat
    };
  }

  // For one rule: the zakat under every option, everything else left as it is.
  function alternatives(RULES, input, ruleId) {
    var current = choiceOf(RULES, input, ruleId);
    var base = compute(RULES, input).zakat;
    var start = startChoice(RULES, ruleId, input.school || "none");
    return RULES.rules[ruleId].options.map(function (o) {
      var copy = JSON.parse(JSON.stringify(input));
      copy.choices = copy.choices || {};
      copy.choices[ruleId] = o.id;
      var z = compute(RULES, copy).zakat;
      return { id: o.id, label: o.label, note: o.note || "", zakat: z, difference: round2(z - base), chosen: o.id === current, start: o.id === start };
    });
  }

  var API = { compute: compute, alternatives: alternatives, choiceOf: choiceOf, startChoice: startChoice, num: num, round2: round2 };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.ZAKAT_ENGINE = API;
})(typeof window !== "undefined" ? window : this);
