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
  function startChoice(RULES, ruleId, school, country) {
    var s = RULES.rules[ruleId].start;
    if (typeof s === "string") return s;
    if (s.bySchool && s.bySchool[school]) return s.bySchool[school]; // a chosen school wins
    return s.byCountry[country] || s.byCountry.US;
  }
  // The choice in force: the visitor's own, or the starting choice.
  function choiceOf(RULES, input, ruleId) {
    var picked = input.choices && input.choices[ruleId];
    var rule = RULES.rules[ruleId];
    if (picked && rule.options.some(function (o) { return o.id === picked; })) return picked;
    return startChoice(RULES, ruleId, input.school || "none", input.country || "US");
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

    // ----- shares and funds -----
    function option(ruleId, id) {
      return RULES.rules[ruleId].options.filter(function (o) { return o.id === id; })[0];
    }
    function longTermPercent(choiceId) {
      var o = option("longTermShares", choiceId);
      if (o.percent != null) return o.percent;
      return Math.min(100, num(e.sharesOwnPct)); // "own": the visitor's own percentage
    }
    function longTermWhy(choiceId, pct) {
      return option("longTermShares", choiceId).dividendsOnly ? "Dividends only. They are in your cash" : pct + "% of market value";
    }
    if (num(e.sharesLong)) {
      var lp = longTermPercent(c("longTermShares"));
      add("longTermShares", "Long-term shares and funds", num(e.sharesLong) * lp / 100, longTermWhy(c("longTermShares"), lp));
    }
    if (num(e.sharesTrading)) add("tradingShares", "Shares bought to trade", num(e.sharesTrading), "Full market value");

    // ----- employer shares -----
    if (num(e.empVested)) {
      var vp = longTermPercent(c("longTermShares")); // counted like long-term shares
      add("vestedShares", "Vested employer shares", num(e.empVested) * vp / 100, longTermWhy(c("longTermShares"), vp));
    }
    if (num(e.empUnvested)) add("unvestedShares", "Unvested employer shares", 0, "Nothing until they vest");
    if (num(e.sharePlanCash)) add("sharePlanCash", "Share purchase plan money", num(e.sharePlanCash), "Counted as cash");
    if (num(e.optionsGain)) add("stockOptions", "Usable stock options", 0, "Nothing until they are used");

    // ----- retirement accounts -----
    function account(ruleId, label, balance, contributions, pot) {
      var o = option(ruleId, c(ruleId)), amount, why;
      if (o.contributionsOnly) {
        amount = Math.min(balance, num(contributions));
        why = "Your contributions only";
      } else if (o.takeOff) {
        var off = 0, parts = [];
        if (o.takeOff.indexOf("tax") >= 0) { off += num(e.taxPct); parts.push(num(e.taxPct) + "% tax"); }
        if (o.takeOff.indexOf("penalty") >= 0) { off += num(e.penaltyPct); parts.push(num(e.penaltyPct) + "% penalty"); }
        amount = balance * Math.max(0, 100 - off) / 100;
        why = "Balance minus " + parts.join(" and ");
      } else if (o.byFundType) {
        var ft = RULES.ukFundTypes.filter(function (f) { return f.id === ((pot && pot.fund) || ""); })[0] || RULES.ukFundTypes[0];
        var fp = ft.own ? Math.min(100, num(pot.ownPct)) : ft.percent;
        amount = balance * fp / 100;
        why = fp + "% of the pot" + (ft.own ? ", your own figure" : ft.id ? ", " + ft.label.toLowerCase() : "");
      } else if (o.ownPercent) {
        var typed = e[o.ownPercent];
        var pct = typed == null || String(typed).trim() === "" ? o.defaultPercent : Math.min(100, num(typed));
        amount = balance * pct / 100;
        why = pct + "% of the balance, the zakatable share";
      } else {
        amount = balance * o.percent / 100;
        why = o.percent === 0 ? o.label : o.percent + "% of " + (ruleId.indexOf("uk") === 0 ? "the pot" : "the balance");
      }
      add(ruleId, label, amount, why);
    }
    (e.usAccounts || []).forEach(function (a, i) {
      if (!num(a.balance)) return;
      var n = (e.usAccounts.length > 1 ? " " + (i + 1) : "");
      if (a.roth && !a.open) account("usRothLocked", "Roth account" + n, num(a.balance), a.contributions);
      else account(a.open ? "usRetirementOpen" : "usRetirementLocked", (a.roth ? "Roth account" : "401(k) or IRA") + n, num(a.balance));
    });
    (e.ukPots || []).forEach(function (a, i) {
      if (!num(a.balance)) return;
      var n = (e.ukPots.length > 1 ? " " + (i + 1) : "");
      account(a.open ? "ukPotOpen" : "ukPotLocked", "Pension pot" + n, num(a.balance), null, a);
    });
    if (num(e.ukFinalSalary) || e.ukHasFinalSalary) add("ukFinalSalary", "Final salary pension", 0, "Nothing until it is paid");

    if (num(e.owedReliable)) {
      var owedHow = c("owedReliable"), now = owedHow === "now";
      add("owedReliable", "Reliable money owed to you", now ? num(e.owedReliable) : 0,
        now ? "Counted now" : owedHow === "oneYear" ? "One year\u2019s zakat when it is received" : "Counted when received");
    }
    if (num(e.owedDoubtful)) add("owedDoubtful", "Doubtful money owed to you", 0, "Left out. Pay when it is received");

    if (num(e.bills)) {
      var off = c("bills") === "deduct";
      add("bills", "Bills already due", off ? num(e.bills) : 0, off ? "Taken off" : "Not taken off", -1);
    }

    (e.loans || []).forEach(function (loan) {
      var cap12 = num(loan.capital12), month = num(loan.monthPayment);
      if (!cap12 && !month) return;
      var how = c("longTermDebt"), amt = 0, why = "";
      if (how === "twelveMonths") { amt = cap12; why = "Capital due in the next 12 months"; }
      else if (how === "oneMonth") { amt = month; why = "One month\u2019s payment"; }
      else { why = "Nothing taken off"; }
      add("longTermDebt", loan.label || "Loan", amt, why, -1);
    });

    var net = 0;
    lines.forEach(function (l) { net += l.amount; });
    net = round2(Math.max(0, net));

    var grams = N.nisabGrams[input.country] || N.nisabGrams.US;
    var goldNisab = round2(grams.gold * gold);
    var silverNisab = round2(grams.silver * silver);
    var nisabChoice = c("nisab");
    var nisab = nisabChoice === "silver" ? silverNisab : goldNisab;
    var yearChoice = c("year");
    var rate = yearChoice === "solar" ? N.solarRate : N.lunarRate;
    var pricesOk = gold > 0 && silver > 0;
    var above = pricesOk && net >= nisab && net > 0;
    var zakat = above ? round2(net * rate) : 0;

    return {
      lines: lines, counted: net, nisabGrams: grams, goldNisab: goldNisab, silverNisab: silverNisab,
      nisabChoice: nisabChoice, nisab: nisab, yearChoice: yearChoice, rate: rate,
      aboveNisab: above, pricesOk: pricesOk, zakat: zakat
    };
  }

  // For one rule: the zakat under every option, everything else left as it is.
  function alternatives(RULES, input, ruleId) {
    var current = choiceOf(RULES, input, ruleId);
    var base = compute(RULES, input).zakat;
    var start = startChoice(RULES, ruleId, input.school || "none", input.country || "US");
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
