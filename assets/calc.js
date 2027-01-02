// The calculator screens. Figures are kept only in this browser (localStorage) and are never sent anywhere.
// The rules come from rules.js and the sums from engine.js.
(function () {
  var RULES = window.ZAKAT_RULES, ENGINE = window.ZAKAT_ENGINE;
  var KEY = "zakat-figures-v1";
  var app = document.getElementById("app");
  var filePrices = null; // today's prices from assets/prices.json

  var STEPS = ["start", "prices", "cash", "bars", "jewellery", "crypto", "shares", "employer", "retirement", "owed", "debts", "result"];
  var LOANS = [["mortgage", "Mortgage"], ["student", "Student loan"], ["car", "Car finance"]];

  function blank() {
    return {
      v: 1, step: 0, country: "", school: "none",
      prices: { gold: "", silver: "", own: false },
      entries: {
        cash: "", goldGrams: "", silverGrams: "",
        jewGoldGrams: "", jewGoldKarat: "", jewSilverGrams: "", jewSilverFineness: "",
        crypto: "", owedReliable: "", owedDoubtful: "", bills: "",
        sharesLong: "", sharesOwnPct: "", sharesTrading: "",
        empVested: "", empUnvested: "", sharePlanCash: "", optionsGain: "",
        usAccounts: [{ balance: "", open: "" }], taxPct: "", penaltyPct: "", retirementSharePct: "",
        ukPots: [{ balance: "", open: "" }], ukHasFinalSalary: false,
        mortgageCapital12: "", mortgageMonth: "", mortgageBalance: "",
        studentCapital12: "", studentMonth: "", studentBalance: "",
        carCapital12: "", carMonth: "", carBalance: ""
      },
      choices: {}
    };
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1) {
        var b = blank();
        Object.keys(b.entries).forEach(function (k) {
          var v = s.entries && s.entries[k];
          if (v == null) return;
          if (Array.isArray(b.entries[k])) {
            if (Array.isArray(v) && v.length) b.entries[k] = v.slice(0, 5).map(function (a) { return { balance: String((a && a.balance) || ""), open: a && (a.open === "yes" || a.open === "no") ? a.open : "", roth: !!(a && a.roth), contributions: String((a && a.contributions) || ""), fund: String((a && a.fund) || ""), ownPct: String((a && a.ownPct) || "") }; });
          } else if (typeof b.entries[k] === "boolean") b.entries[k] = !!v;
          else b.entries[k] = String(v);
        });
        b.step = Math.min(Math.max(0, s.step | 0), STEPS.length - 1);
        b.country = s.country === "US" || s.country === "UK" ? s.country : "";
        b.school = s.school || "none";
        if (s.prices) b.prices = { gold: s.prices.gold || "", silver: s.prices.silver || "", own: !!s.prices.own };
        b.choices = s.choices || {};
        if (!b.country) b.step = 0;
        return b;
      }
    } catch (e) {}
    return blank();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  var state = load();

  // ---------- small helpers ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function sym() { return state.country === "UK" ? "\u00a3" : "$"; }
  function money(n) {
    return new Intl.NumberFormat(state.country === "UK" ? "en-GB" : "en-US",
      { style: "currency", currency: state.country === "UK" ? "GBP" : "USD" }).format(n);
  }
  function niceDate(iso) {
    var d = new Date(iso + "T00:00:00Z");
    return isNaN(d) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  }
  function engineInput() {
    var e = state.entries;
    return {
      country: state.country, school: state.school,
      prices: { gold: state.prices.gold, silver: state.prices.silver },
      choices: state.choices,
      entries: {
        cash: e.cash, goldGrams: e.goldGrams, silverGrams: e.silverGrams,
        jewGoldGrams: e.jewGoldGrams, jewGoldKarat: e.jewGoldKarat,
        jewSilverGrams: e.jewSilverGrams, jewSilverFineness: e.jewSilverFineness,
        crypto: e.crypto, owedReliable: e.owedReliable, owedDoubtful: e.owedDoubtful, bills: e.bills,
        sharesLong: e.sharesLong, sharesOwnPct: e.sharesOwnPct, sharesTrading: e.sharesTrading,
        empVested: e.empVested, empUnvested: e.empUnvested, sharePlanCash: e.sharePlanCash, optionsGain: e.optionsGain,
        usAccounts: state.country === "US" ? e.usAccounts.map(function (a) { return { balance: a.balance, open: a.open === "yes", roth: !!a.roth, contributions: a.contributions }; }) : [],
        taxPct: e.taxPct, penaltyPct: e.penaltyPct, retirementSharePct: e.retirementSharePct,
        ukPots: state.country === "UK" ? e.ukPots.map(function (a) { return { balance: a.balance, open: a.open === "yes", fund: a.fund || "", ownPct: a.ownPct }; }) : [],
        ukHasFinalSalary: state.country === "UK" && e.ukHasFinalSalary,
        loans: LOANS.map(function (l) { return { label: l[1], capital12: e[l[0] + "Capital12"], monthPayment: e[l[0] + "Month"], balance: e[l[0] + "Balance"] }; })
      }
    };
  }
  function applyFilePrices() {
    if (state.prices.own || !filePrices || !state.country) return;
    var p = filePrices[state.country];
    if (p && p.gold && p.silver) { state.prices.gold = String(p.gold); state.prices.silver = String(p.silver); }
  }

  // ---------- building blocks ----------
  function moneyField(id, label, hint) {
    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' +
      '<div class="money"><span>' + sym() + '</span><input type="text" inputmode="decimal" autocomplete="off" id="' + id + '" data-entry="' + id + '" value="' + esc(state.entries[id]) + '"></div>' +
      (hint ? '<div class="hint">' + esc(hint) + '</div>' : '') + '</div>';
  }
  function gramField(id, label, hint) {
    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' +
      '<div class="money unit"><input type="text" inputmode="decimal" autocomplete="off" id="' + id + '" data-entry="' + id + '" value="' + esc(state.entries[id]) + '"><span>g</span></div>' +
      (hint ? '<div class="hint">' + esc(hint) + '</div>' : '') + '</div>';
  }
  function percentField(id, label, hint) {
    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' +
      '<div class="money unit"><input type="text" inputmode="decimal" autocomplete="off" id="' + id + '" data-entry="' + id + '" data-rerender="1" value="' + esc(state.entries[id]) + '"><span>%</span></div>' +
      (hint ? '<div class="hint">' + esc(hint) + '</div>' : '') + '</div>';
  }
  var askRestart = false; // "Start again" on the result page, waiting for a yes
  var pending = null; // an out-of-school opinion waiting for the visitor to confirm
  function outside(opt) {
    return !!(opt.schools && state.school !== "none" && opt.schools.indexOf(state.school) < 0);
  }
  // Who holds an opinion, with its link, or a plain label when no named scholar was found.
  function heldBy(opt) {
    var h = "";
    if (opt.heldBy) h += '<small>' + esc(opt.heldBy) + '</small>';
    return h;
  }
  // The amount column of one opinion on a switch.
  function amtHTML(ruleId, o) {
    var opt = RULES.rules[ruleId].options.filter(function (x) { return x.id === o.id; })[0];
    if (opt.takeOff && !o.chosen && !opt.takeOff.some(function (k) { return ENGINE.num(state.entries[k + "Pct"]); })) {
      return "<b>\u2013</b><small>Tap to enter your " + opt.takeOff.join(" and ") + "</small>";
    }
    if (ruleId === "longTermShares" && o.id === "own" && !o.chosen && String(state.entries.sharesOwnPct).trim() === "") {
      return "<b>\u2013</b><small>Tap to enter your percentage</small>";
    }
    var diff = o.chosen ? "Your result" : (o.difference === 0 ? "No change" : (o.difference > 0 ? money(o.difference) + " more" : money(-o.difference) + " less"));
    return "<b>" + money(o.zakat) + "</b><small>" + diff + "</small>";
  }
  // One switch: every opinion, the zakat under each, the difference, the sources and the review label.
  function switchGroup(id) {
    var rule = RULES.rules[id], input = engineInput(), chosenId = ENGINE.choiceOf(RULES, input, id);
    var h = '<div class="group" data-group="' + id + '"><div>' + statusChip(rule) + '</div><h2>' + esc(rule.question || rule.title) + '</h2><div class="choices" role="radiogroup" aria-label="' + esc(rule.title) + '">';
    ENGINE.alternatives(RULES, input, id).forEach(function (o) {
      var opt = rule.options.filter(function (x) { return x.id === o.id; })[0];
      h += '<label class="choice' + (o.chosen ? " on" : "") + '"><input type="radio" name="sw-' + id + '" data-switch="' + id + '" value="' + o.id + '"' + (o.chosen ? " checked" : "") + '>' +
        '<span><b>' + esc(o.label) + (o.start ? '<span class="tag">Starting choice</span>' : '') + (outside(opt) ? '<span class="tag out">Outside your school</span>' : '') + '</b>' +
        (o.note ? '<small>' + esc(o.note) + '</small>' : '') + heldBy(opt) + '</span>' +
        '<span class="amt">' + amtHTML(id, o) + '</span></label>';
    });
    h += '</div>';
    if (pending && pending.rule === id) {
      var school = RULES.schools.filter(function (x) { return x.id === state.school; })[0].label;
      h += '<div class="confirm" role="alert"><p>This opinion is outside the ' + esc(school) + ' school you chose. Apply it only if it is the ruling of the scholar you follow.</p>' +
        '<div class="nav"><button type="button" class="btn outline" data-cancel="1" style="flex:1">Keep my school\u2019s</button><button type="button" class="btn" data-confirm="1">Apply it</button></div></div>';
    }
    var chosen = rule.options.filter(function (x) { return x.id === chosenId; })[0];
    if (id === "longTermShares" && chosenId === "own") h += percentField("sharesOwnPct", "Your own percentage", "The share of each company\u2019s value held as cash, money owed to it and stock for sale.");
    if (chosen.ownPercent) h += percentField(chosen.ownPercent, "Zakatable share of your funds", "Leave empty to use " + chosen.defaultPercent + "%, an estimate. Your fund\u2019s real figure is the share of its holdings in cash, money owed to it and stock for sale.");
    if (chosen.takeOff) {
      h += '<div class="two">';
      if (chosen.takeOff.indexOf("tax") >= 0) h += percentField("taxPct", "Tax on withdrawal", "Your income tax rate.");
      if (chosen.takeOff.indexOf("penalty") >= 0) h += percentField("penaltyPct", "Penalty", "Usually 10%.");
      h += '</div>';
    }
    if (rule.footnote) h += '<p class="src">' + esc(rule.footnote) + '</p>';
    return h + sources(rule) + '</div>';
  }
  function accountList(key, word) {
    var h = "";
    state.entries[key].forEach(function (a, i) {
      var many = state.entries[key].length > 1;
      h += '<div class="group"><h2>' + word + (many ? " " + (i + 1) : "") + '</h2>' +
        '<div class="field"><label for="' + key + i + '">' + (key === "ukPots" ? "Value of the pot today" : "Balance today") + '</label><div class="money"><span>' + sym() + '</span>' +
        '<input type="text" inputmode="decimal" autocomplete="off" id="' + key + i + '" data-list="' + key + '" data-i="' + i + '" data-rerender="1" value="' + esc(a.balance) + '"></div></div>' +
        '<div class="field"><label>Can you take money out today without a penalty?</label>' +
        (key === "usAccounts" ? '<div class="hint">In the US that means age 59\u00bd or older.</div>' : '<div class="hint">That is, you have reached the age at which your pension lets you take money.</div>') +
        '<div class="two">' + ["no", "yes"].map(function (v) {
          return '<label class="choice' + (a.open === v ? " on" : "") + '"><input type="radio" name="' + key + "-open-" + i + '" data-open="' + key + '" data-i="' + i + '" value="' + v + '"' + (a.open === v ? " checked" : "") + '><span><b>' + (v === "no" ? "No" : "Yes") + '</b></span></label>';
        }).join("") + '</div></div>' +
        (key === "usAccounts" ? '<label class="choice' + (a.roth ? " on" : "") + '"><input type="checkbox" data-roth="' + i + '"' + (a.roth ? " checked" : "") + '><span><b>This is a Roth account</b><small>Roth IRA or Roth 401(k).</small></span></label>' +
          (a.roth && a.open !== "yes" ? '<div class="field"><label for="contrib' + i + '">Total contributions you have paid in</label><div class="money"><span>' + sym() + '</span>' +
          '<input type="text" inputmode="decimal" autocomplete="off" id="contrib' + i + '" data-contrib="' + i + '" value="' + esc(a.contributions || "") + '"></div>' +
          '<div class="hint">Only used if you choose \u201cYour contributions only\u201d.</div></div>' : '') : '') +
        (key === "ukPots" ? '<div class="field"><label for="fund' + i + '">What is this pot mostly invested in?</label><select id="fund' + i + '" data-fund="' + i + '">' +
          RULES.ukFundTypes.map(function (f) { return '<option value="' + f.id + '"' + ((a.fund || "") === f.id ? " selected" : "") + '>' + esc(f.label) + (f.own ? "" : " (" + f.percent + "%)") + '</option>'; }).join("") +
          '</select><div class="hint">Your pension statement or app names the fund. Only used under \u201cA share of the pot\u201d.</div></div>' +
          (a.fund === "own" ? '<div class="field"><label for="fundpct' + i + '">Your own percentage</label><div class="money unit"><input type="text" inputmode="decimal" autocomplete="off" id="fundpct' + i + '" data-fundpct="' + i + '" value="' + esc(a.ownPct || "") + '"><span>%</span></div></div>' : '') : '') +
        (many ? '<button type="button" class="linkbtn" data-remove="' + key + '" data-i="' + i + '">Remove this one</button>' : '') + '</div>';
    });
    if (state.entries[key].length < 5) h += '<button type="button" class="linkbtn" data-add="' + key + '">Add another ' + word.toLowerCase() + '</button>';
    return h;
  }
  function selectField(id, label, options) {
    var h = '<div class="field"><label for="' + id + '">' + esc(label) + '</label><select id="' + id + '" data-entry="' + id + '">';
    options.forEach(function (o) {
      h += '<option value="' + o[0] + '"' + (String(state.entries[id]) === String(o[0]) ? " selected" : "") + '>' + esc(o[1]) + '</option>';
    });
    return h + '</select></div>';
  }
  function head(title, help) {
    var n = state.step, last = STEPS.length - 1;
    return '<div><div class="step">Step ' + (n + 1) + ' of ' + (last + 1) + '</div>' +
      '<div class="bar"><i style="width:' + Math.round((n + 1) / (last + 1) * 100) + '%"></i></div></div>' +
      '<h1 class="q">' + esc(title) + '</h1>' + (help ? '<p class="help">' + help + '</p>' : '');
  }
  function nav(nextLabel) {
    return '<p class="msg error" id="err" hidden></p><div class="nav">' +
      (state.step > 0 ? '<button type="button" class="btn outline" id="back">Back</button>' : '') +
      '<button type="button" class="btn" id="next">' + esc(nextLabel || "Next") + '</button></div>';
  }
  function statusChip(rule) {
    return rule.disputed ? '<span class="chip">' + esc(RULES.label) + '</span>' : "";
  }
  // One closed "Sources" line per switch. The links show only when it is tapped.
  function sources(rule) {
    var list = (rule.sources || []).slice(), seen = {};
    list.forEach(function (x) { seen[x.url] = 1; });
    rule.options.forEach(function (o) { if (o.link && !seen[o.link]) { seen[o.link] = 1; list.push({ name: o.heldBy || o.label, url: o.link }); } });
    if (!list.length) return "";
    return '<details class="src"><summary>Sources</summary><ul>' + list.map(function (x) {
      return '<li><a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">' + esc(x.name) + '</a></li>';
    }).join("") + '</ul></details>';
  }

  // ---------- screens ----------
  var screens = {
    start: function () {
      var h = head("Where do you live?", "This sets the currency and the starting choices. You can change every choice later.");
      h += '<div class="choices" role="radiogroup" aria-label="Country">';
      [["US", "United States", "Dollars"], ["UK", "United Kingdom", "Pounds"]].forEach(function (c) {
        h += '<label class="choice' + (state.country === c[0] ? " on" : "") + '"><input type="radio" name="country" value="' + c[0] + '"' + (state.country === c[0] ? " checked" : "") + '><span><b>' + c[1] + '</b><small>' + c[2] + '</small></span></label>';
      });
      h += '</div><div class="field"><label for="school">Your school of thought (optional)</label><select id="school">';
      RULES.schools.forEach(function (s) { h += '<option value="' + s.id + '"' + (state.school === s.id ? " selected" : "") + '>' + esc(s.label) + '</option>'; });
      h += '</select><div class="hint">This only sets where the switches start. You will see every opinion either way.</div></div>';
      return h + nav("Start");
    },
    prices: function () {
      var N = RULES.numbers, r = ENGINE.compute(RULES, engineInput());
      var from = filePrices && filePrices.date && !state.prices.own
        ? "Prices from " + niceDate(filePrices.date) + ". Change them if yours differ."
        : (state.prices.own ? "You typed these prices yourself." : "No price could be loaded. Please type today\u2019s prices.");
      var h = head("Gold and silver prices", esc(from));
      h += '<div class="field"><label for="pgold">Gold, price per gram</label><div class="money"><span>' + sym() + '</span><input type="text" inputmode="decimal" autocomplete="off" id="pgold" data-price="gold" value="' + esc(state.prices.gold) + '"></div></div>';
      h += '<div class="field"><label for="psilver">Silver, price per gram</label><div class="money"><span>' + sym() + '</span><input type="text" inputmode="decimal" autocomplete="off" id="psilver" data-price="silver" value="' + esc(state.prices.silver) + '"></div></div>';
      if (state.prices.own && filePrices && filePrices.date) h += '<button type="button" class="linkbtn" id="resetprices">Use the prices from ' + esc(niceDate(filePrices.date)) + '</button>';
      h += '<div class="card"><ul class="rows">' +
        '<li><span>Gold nisab (' + r.nisabGrams.gold + ' g)</span><span class="num" id="gn">' + (r.goldNisab ? money(r.goldNisab) : "\u2013") + '</span></li>' +
        '<li><span>Silver nisab (' + r.nisabGrams.silver + ' g)</span><span class="num" id="sn">' + (r.silverNisab ? money(r.silverNisab) : "\u2013") + '</span></li>' +
        '</ul><div class="card-foot">The nisab is the minimum wealth before zakat is due.</div></div>';
      return h + nav();
    },
    cash: function () {
      return head("Cash", "Money in hand, in bank accounts and in savings accounts, added together.") +
        moneyField("cash", "Total cash") + nav();
    },
    bars: function () {
      return head("Gold and silver", "Bars and coins, and any jewellery you keep as savings and do not wear.") +
        gramField("goldGrams", "Gold, in grams of pure gold") +
        gramField("silverGrams", "Silver, in grams of pure silver") + nav();
    },
    jewellery: function () {
      var rule = RULES.rules.jewellery;
      return head("Jewellery you wear", "The schools differ on whether worn jewellery is counted. Enter it here and the result shows both answers.") +
        '<div>' + statusChip(rule) + '</div>' +
        '<div class="group"><h2>Gold jewellery</h2>' + gramField("jewGoldGrams", "Weight") +
        selectField("jewGoldKarat", "Karat", [["", "Choose the karat"], [24, "24 karat"], [22, "22 karat"], [21, "21 karat"], [18, "18 karat"], [14, "14 karat"], [9, "9 karat"]]) + '</div>' +
        '<div class="group"><h2>Silver jewellery</h2>' + gramField("jewSilverGrams", "Weight") +
        selectField("jewSilverFineness", "Purity", [["", "Choose the purity"], [0.999, "Fine silver (999)"], [0.925, "Sterling silver (925)"], [0.8, "800 silver"]]) + '</div>' +
        '<p class="help">Only the pure metal is valued. Leave out the weight of any stones.</p>' + nav();
    },
    crypto: function () {
      return head("Crypto coins", "The value today of coins such as Bitcoin, added together.") +
        moneyField("crypto", "Total value today") + nav();
    },
    shares: function () {
      return head("Shares and funds", "Include investment accounts and, in the UK, stocks and shares ISAs. Leave out retirement accounts and employer shares. They come next.") +
        moneyField("sharesLong", "Held for the long term", "Market value today of shares and funds you plan to keep.") +
        moneyField("sharesTrading", "Bought to trade", "Market value today of shares you buy and sell for short-term profit. Counted in full.") +
        switchGroup("longTermShares") + nav();
    },
    employer: function () {
      return head("Employer shares", "Shares and options you received through your job.") +
        moneyField("empVested", "Vested shares you still hold", "Market value today. Counted the same way as your long-term shares.") +
        moneyField("empUnvested", "Shares not yet vested", "Nothing is due on these until they vest.") +
        moneyField("sharePlanCash", "Share purchase plan money not yet used", "Money taken from your pay that has not yet bought shares. Counted as cash.") +
        moneyField("optionsGain", "Usable stock options, the gain", "Market price minus your price, for options you can use but have not used. Nothing is due until you use them.") +
        nav();
    },
    retirement: function () {
      var e = state.entries, h;
      if (state.country === "UK") {
        h = head("Pensions", "Workplace and personal pensions where you own a pot.") + accountList("ukPots", "Pension pot");
        var open = e.ukPots.some(function (a) { return a.open === "yes"; }), locked = e.ukPots.some(function (a) { return a.open !== "yes"; });
        if (locked) h += switchGroup("ukPotLocked");
        if (open) h += switchGroup("ukPotOpen");
        h += '<label class="choice' + (e.ukHasFinalSalary ? " on" : "") + '"><input type="checkbox" id="ukHasFinalSalary"' + (e.ukHasFinalSalary ? " checked" : "") + '><span><b>I also have a final salary pension</b><small>Nothing is due on it until it is paid.</small></span></label>';
      } else {
        h = head("Retirement accounts", "401(k), 403(b), traditional IRA and Roth IRA.") + accountList("usAccounts", "Account");
        var openU = e.usAccounts.some(function (a) { return a.open === "yes"; }), lockedU = e.usAccounts.some(function (a) { return a.open !== "yes" && !a.roth; });
        if (lockedU) h += switchGroup("usRetirementLocked");
        if (e.usAccounts.some(function (a) { return a.open !== "yes" && a.roth; })) h += switchGroup("usRothLocked");
        if (openU) h += switchGroup("usRetirementOpen");
      }
      return h + nav();
    },
    owed: function () {
      return head("Money owed to you", "Loans you gave and money people owe you.") +
        moneyField("owedReliable", "Owed by someone reliable", "You expect to be paid back.") +
        moneyField("owedDoubtful", "Doubtful", "You may never be paid back. This is left out. Pay zakat on it when it is received.") + nav();
    },
    debts: function () {
      var h = head("Bills and loans", "What you owe.") +
        moneyField("bills", "Bills already due", "Rent, utilities, tax or card bills that are due now and unpaid.");
      LOANS.forEach(function (l) {
        h += '<div class="group"><h2>' + l[1] + '</h2>' +
          moneyField(l[0] + "Capital12", "Capital due in the next 12 months", "The part that repays the loan itself. Leave out interest.") +
          moneyField(l[0] + "Month", "One month\u2019s full payment") + '</div>';
      });
      h += '<p class="help">Fill in both boxes for each loan, so the switch below can show every opinion.</p>';
      return h + switchGroup("longTermDebt") + nav("See my zakat");
    },
    result: function () {
      var input = engineInput(), r = ENGINE.compute(RULES, input), N = RULES.numbers;
      var h = '<h1 class="q">Your zakat</h1>';
      var yearText = r.yearChoice === "solar" ? "solar year" : "lunar year";
      var nisabName = r.nisabChoice === "silver" ? "silver" : "gold";
      h += '<div class="total"><div class="label">Zakat due</div><div class="big">' + money(r.zakat) + '</div>';
      if (!r.pricesOk) h += '<p>Gold and silver prices are missing. Go back and type them in.</p>';
      else if (r.aboveNisab) h += '<p>' + money(r.counted) + ' counted \u00d7 ' + (r.yearChoice === "solar" ? "2.577%" : "2.5%") + ' (' + yearText + ').</p>';
      else h += '<p>Your counted wealth of ' + money(r.counted) + ' is below the ' + nisabName + ' nisab of ' + money(r.nisab) + ', so nothing is due under this choice.</p>';
      h += '</div>';

      h += '<div class="card"><div class="card-head"><strong>The working</strong><span>' + (state.country === "UK" ? "Pounds" : "Dollars") + '</span></div><ul class="rows">';
      if (!r.lines.length) h += '<li><span>No figures entered yet.</span></li>';
      r.lines.forEach(function (l) {
        h += '<li><div>' + esc(l.label) + '<small>' + esc(l.working) + '</small></div><span class="num">' + (l.amount < 0 ? "\u2212" + money(-l.amount) : money(l.amount)) + '</span></li>';
      });
      h += '<li class="sum"><span>Counted wealth</span><span class="num">' + money(r.counted) + '</span></li></ul>' +
        '<div class="card-foot">Gold nisab (' + r.nisabGrams.gold + ' g): ' + money(r.goldNisab) + '. Silver nisab (' + r.nisabGrams.silver + ' g): ' + money(r.silverNisab) + '.<br>Gold ' + money(ENGINE.num(state.prices.gold)) + ' and silver ' + money(ENGINE.num(state.prices.silver)) + ' per gram' +
        (filePrices && filePrices.date && !state.prices.own ? ', prices from ' + esc(niceDate(filePrices.date)) : ', typed by you') + '.</div></div>';

      var e = input.entries, n = ENGINE.num, show = [];
      if (n(e.sharesLong) || n(e.empVested)) show.push("longTermShares");
      if (e.usAccounts.some(function (a) { return n(a.balance) && !a.open && !a.roth; })) show.push("usRetirementLocked");
      if (e.usAccounts.some(function (a) { return n(a.balance) && !a.open && a.roth; })) show.push("usRothLocked");
      if (e.usAccounts.some(function (a) { return n(a.balance) && a.open; })) show.push("usRetirementOpen");
      if (e.ukPots.some(function (a) { return n(a.balance) && !a.open; })) show.push("ukPotLocked");
      if (e.ukPots.some(function (a) { return n(a.balance) && a.open; })) show.push("ukPotOpen");
      if (n(e.jewGoldGrams) || n(e.jewSilverGrams)) show.push("jewellery");
      if (n(e.owedReliable)) show.push("owedReliable");
      if (n(e.bills)) show.push("bills");
      if (e.loans.some(function (l) { return n(l.capital12) || n(l.monthPayment); })) show.push("longTermDebt");
      show.push("nisab", "year");

      h += '<h2>The other opinions</h2><p class="follow">Choose the opinion of the scholar or body you follow, not the smallest amount.</p>' +
        '<p class="help">Each switch shows what your zakat would be under that opinion.</p>';
      show.forEach(function (id) { h += switchGroup(id); });
      if (ENGINE.num(e.owedDoubtful)) h += '<p class="help">Doubtful money owed to you (' + money(ENGINE.num(e.owedDoubtful)) + ') is left out. Pay zakat on it when it is received.</p>';

      h += '<div class="nav"><button type="button" class="btn outline" id="back" style="flex:1">Change my figures</button>' +
        '<button type="button" class="btn outline plain" id="restart" style="flex:1">Start again</button></div>';
      if (askRestart) h += '<div class="confirm" role="alert" id="restartask"><p>This removes all your figures from this device. Start again?</p>' +
        '<div class="nav"><button type="button" class="btn outline" id="restartno" style="flex:1">Cancel</button><button type="button" class="btn" id="restartyes">Yes, start again</button></div></div>';
      return h;
    }
  };

  // ---------- behaviour ----------
  function render(keepScroll) {
    if (!keepScroll) { pending = null; askRestart = false; }
    document.getElementById("pill").textContent = state.country === "UK" ? "United Kingdom" : state.country === "US" ? "United States" : "US and UK";
    app.innerHTML = screens[STEPS[state.step]]();
    if (!keepScroll) window.scrollTo(0, 0);
  }
  function fail(text) { var el = document.getElementById("err"); if (el) { el.textContent = text; el.hidden = false; } }
  function validate() {
    var name = STEPS[state.step], e = state.entries, n = ENGINE.num;
    if (name === "start" && !state.country) return "Please choose the country you live in.";
    if (name === "prices" && (!n(state.prices.gold) || !n(state.prices.silver))) return "Please type a price for both gold and silver.";
    if (name === "jewellery") {
      if (n(e.jewGoldGrams) && !e.jewGoldKarat) return "Please choose the karat of your gold jewellery.";
      if (n(e.jewSilverGrams) && !e.jewSilverFineness) return "Please choose the purity of your silver jewellery.";
    }
    if (name === "retirement") {
      var list = state.country === "UK" ? e.ukPots : e.usAccounts;
      if (list.some(function (a) { return n(a.balance) && !a.open; })) return "Please answer whether you can take money out today without a penalty.";
      if (state.country === "UK" && list.some(function (a) { return n(a.balance) && a.fund === "own" && String(a.ownPct || "").trim() === ""; })) return "Please type your own percentage for the pot, or pick what it is invested in.";
    }
    if (name === "retirement" && state.country === "US") {
      var inp = engineInput(), missing = null;
      [["usRetirementLocked", function (a) { return !a.open && !a.roth; }], ["usRothLocked", function (a) { return !a.open && a.roth; }], ["usRetirementOpen", function (a) { return a.open; }]].forEach(function (p) {
        if (!inp.entries.usAccounts.some(function (a) { return n(a.balance) && p[1](a); })) return;
        var id = ENGINE.choiceOf(RULES, inp, p[0]);
        var o = RULES.rules[p[0]].options.filter(function (x) { return x.id === id; })[0];
        (o.takeOff || []).forEach(function (k) { if (String(e[k + "Pct"]).trim() === "") missing = missing || k; });
      });
      if (missing) return missing === "tax" ? "Please type the tax you would pay on a withdrawal, as a percentage. Type 0 if none." : "Please type the penalty on a withdrawal, as a percentage. It is usually 10.";
    }
    var bad = null;
    app.querySelectorAll("input[type=text]").forEach(function (i) {
      if (i.value.trim() && !/^[\s$\u00a3]*\d[\d,]*(\.\d+)?\s*$/.test(i.value) && !/^\s*\.\d+\s*$/.test(i.value)) bad = bad || i;
    });
    if (bad) { bad.focus(); return "Please use numbers only, for example 1500 or 1,500.50."; }
    return "";
  }

  // After a figure changes, bring the switch amounts up to date. It waits a moment so that a tap
  // on a button made at the same time is not lost.
  var refreshTimer = null;
  function refreshSoon() {
    clearTimeout(refreshTimer);
    var stepThen = state.step;
    refreshTimer = setTimeout(function () {
      if (state.step !== stepThen) return;
      if (STEPS[state.step] === "result") return render(true);
      var input = engineInput();
      app.querySelectorAll("[data-group]").forEach(function (g) {
        ENGINE.alternatives(RULES, input, g.dataset.group).forEach(function (o) {
          var box = g.querySelector('input[data-switch][value="' + o.id + '"]');
          if (!box) return;
          box.closest("label").querySelector(".amt").innerHTML = amtHTML(g.dataset.group, o);
        });
      });
    }, 250);
  }
  app.addEventListener("input", function (ev) {
    var t = ev.target;
    if (t.dataset.entry) state.entries[t.dataset.entry] = t.value;
    if (t.dataset.list) state.entries[t.dataset.list][+t.dataset.i].balance = t.value;
    if (t.dataset.contrib) state.entries.usAccounts[+t.dataset.contrib].contributions = t.value;
    if (t.dataset.fundpct) state.entries.ukPots[+t.dataset.fundpct].ownPct = t.value;
    if (t.dataset.price) {
      state.prices[t.dataset.price] = t.value; state.prices.own = true;
      var r = ENGINE.compute(RULES, engineInput());
      document.getElementById("gn").textContent = r.goldNisab ? money(r.goldNisab) : "\u2013";
      document.getElementById("sn").textContent = r.silverNisab ? money(r.silverNisab) : "\u2013";
    }
    save();
  });
  // Tapping a box selects what is in it, so typing replaces the old number instead of adding to it.
  app.addEventListener("focusin", function (ev) {
    var t = ev.target;
    if (t.tagName === "INPUT" && t.type === "text" && t.value) setTimeout(function () { try { t.select(); } catch (e) {} }, 0);
  });
  app.addEventListener("change", function (ev) {
    var t = ev.target;
    if (t.name === "country") {
      if (state.country !== t.value) { state.country = t.value; state.prices = { gold: "", silver: "", own: false }; applyFilePrices(); }
      save(); render(true);
    } else if (t.id === "school") {
      state.school = t.value; save();
    } else if (t.dataset.open) {
      state.entries[t.dataset.open][+t.dataset.i].open = t.value; save(); render(true);
    } else if (t.dataset.roth) {
      state.entries.usAccounts[+t.dataset.roth].roth = t.checked; save(); render(true);
    } else if (t.dataset.fund) {
      state.entries.ukPots[+t.dataset.fund].fund = t.value; save(); render(true);
    } else if (t.dataset.contrib || t.dataset.fundpct) {
      save(); refreshSoon();
    } else if (t.id === "ukHasFinalSalary") {
      state.entries.ukHasFinalSalary = t.checked; save(); render(true);
    } else if (t.dataset.list) {
      save(); refreshSoon();
    } else if (t.dataset.entry) {
      state.entries[t.dataset.entry] = t.value; save(); refreshSoon();
    } else if (t.dataset.switch) {
      var picked = RULES.rules[t.dataset.switch].options.filter(function (x) { return x.id === t.value; })[0];
      if (outside(picked)) { pending = { rule: t.dataset.switch, option: t.value }; render(true); return; }
      pending = null; state.choices[t.dataset.switch] = t.value; save(); render(true);
    }
  });
  app.addEventListener("click", function (ev) {
    var t = ev.target;
    if (t.id === "next") {
      var problem = validate();
      if (problem) return fail(problem);
      state.step = Math.min(state.step + 1, STEPS.length - 1); save(); render();
    } else if (t.id === "back") {
      state.step = STEPS[state.step] === "result" ? 0 : Math.max(0, state.step - 1); save(); render();
    } else if (t.dataset.confirm && pending) {
      state.choices[pending.rule] = pending.option; pending = null; save(); render(true);
    } else if (t.dataset.cancel) {
      pending = null; render(true);
    } else if (t.dataset.add) {
      state.entries[t.dataset.add].push({ balance: "", open: "", roth: false, contributions: "", fund: "", ownPct: "" }); save(); render(true);
    } else if (t.dataset.remove) {
      state.entries[t.dataset.remove].splice(+t.dataset.i, 1); save(); render(true);
    } else if (t.id === "restart") {
      askRestart = true; render(true);
      var box = document.getElementById("restartask"); if (box && box.scrollIntoView) box.scrollIntoView({ block: "nearest" });
    } else if (t.id === "restartno") {
      askRestart = false; render(true);
    } else if (t.id === "restartyes") {
      try { localStorage.removeItem(KEY); } catch (e) {}
      state = blank(); applyFilePrices(); render();
    } else if (t.id === "resetprices") {
      state.prices.own = false; applyFilePrices(); save(); render(true);
    }
  });
  document.getElementById("clear").addEventListener("click", function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    state = blank(); applyFilePrices(); render();
    var p = document.createElement("p"); p.className = "msg"; p.textContent = "Your figures have been cleared from this device.";
    app.insertBefore(p, app.firstChild);
  });

  render();
  fetch("../assets/prices.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (p) {
      if (!p || !p.date) return;
      filePrices = p; applyFilePrices(); save();
      if (STEPS[state.step] === "prices" || STEPS[state.step] === "result") render(true);
    })
    .catch(function () {});
})();
