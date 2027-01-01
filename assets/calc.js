// The calculator screens. Figures are kept only in this browser (localStorage) and are never sent anywhere.
// The rules come from rules.js and the sums from engine.js.
(function () {
  var RULES = window.ZAKAT_RULES, ENGINE = window.ZAKAT_ENGINE;
  var KEY = "zakat-figures-v1";
  var app = document.getElementById("app");
  var filePrices = null; // today's prices from assets/prices.json

  var STEPS = ["start", "prices", "cash", "bars", "jewellery", "crypto", "owed", "debts", "result"];

  function blank() {
    return {
      v: 1, step: 0, country: "", school: "none",
      prices: { gold: "", silver: "", own: false },
      entries: {
        cash: "", goldGrams: "", silverGrams: "",
        jewGoldGrams: "", jewGoldKarat: "", jewSilverGrams: "", jewSilverFineness: "",
        crypto: "", owedReliable: "", owedDoubtful: "", bills: "",
        studentCapital12: "", studentMonth: "", studentBalance: ""
      },
      choices: {}
    };
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1) {
        var b = blank();
        Object.keys(b.entries).forEach(function (k) { if (s.entries && s.entries[k] != null) b.entries[k] = s.entries[k]; });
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
        loans: [{ label: "Student loan", capital12: e.studentCapital12, monthPayment: e.studentMonth, balance: e.studentBalance }]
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
    if (rule.disputed && rule.status !== "signed") return '<span class="chip">Pending scholar review</span>';
    if (rule.status === "signed" && rule.signedBy) return '<span class="chip">Signed by ' + esc(rule.signedBy) + '</span>';
    return "";
  }
  function sources(rule) {
    if (!rule.sources || !rule.sources.length) return "";
    return '<p class="src">Sources: ' + rule.sources.map(function (s) {
      return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.name) + '</a>';
    }).join(", ") + '</p>';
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
        '<li><span>Gold nisab (' + N.goldNisabGrams + ' g)</span><span class="num" id="gn">' + (r.goldNisab ? money(r.goldNisab) : "\u2013") + '</span></li>' +
        '<li><span>Silver nisab (' + N.silverNisabGrams + ' g)</span><span class="num" id="sn">' + (r.silverNisab ? money(r.silverNisab) : "\u2013") + '</span></li>' +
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
    owed: function () {
      return head("Money owed to you", "Loans you gave and money people owe you.") +
        moneyField("owedReliable", "Owed by someone reliable", "You expect to be paid back.") +
        moneyField("owedDoubtful", "Doubtful", "You may never be paid back. This is left out. Pay zakat on it when it is received.") + nav();
    },
    debts: function () {
      return head("Bills and loans", "What you owe.") +
        moneyField("bills", "Bills already due", "Rent, utilities, tax or card bills that are due now and unpaid.") +
        '<div class="group"><h2>Student loan</h2>' +
        moneyField("studentCapital12", "Capital due in the next 12 months", "The part that repays the loan itself. Leave out interest.") +
        moneyField("studentMonth", "One month\u2019s full payment") +
        moneyField("studentBalance", "Full balance still owed") +
        '<div class="hint">The last two boxes are only used if you switch to another opinion on the result page.</div></div>' +
        nav("See my zakat");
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
        '<div class="card-foot">Gold nisab (' + N.goldNisabGrams + ' g): ' + money(r.goldNisab) + '. Silver nisab (' + N.silverNisabGrams + ' g): ' + money(r.silverNisab) + '.<br>Gold ' + money(ENGINE.num(state.prices.gold)) + ' and silver ' + money(ENGINE.num(state.prices.silver)) + ' per gram' +
        (filePrices && filePrices.date && !state.prices.own ? ', prices from ' + esc(niceDate(filePrices.date)) : ', typed by you') + '.</div></div>';

      var e = input.entries, loan = e.loans[0];
      var show = [];
      if (ENGINE.num(e.jewGoldGrams) || ENGINE.num(e.jewSilverGrams)) show.push("jewellery");
      if (ENGINE.num(e.owedReliable)) show.push("owedReliable");
      if (ENGINE.num(e.bills)) show.push("bills");
      if (ENGINE.num(loan.capital12) || ENGINE.num(loan.monthPayment) || ENGINE.num(loan.balance)) show.push("longTermDebt");
      show.push("nisab", "year");

      h += '<h2>The other opinions</h2><p class="help">Each switch shows what your zakat would be under that opinion. Tap one to change your result.</p>';
      show.forEach(function (id) {
        var rule = RULES.rules[id];
        h += '<div class="group"><div>' + statusChip(rule) + '</div><h2>' + esc(rule.question || rule.title) + '</h2><div class="choices" role="radiogroup" aria-label="' + esc(rule.title) + '">';
        ENGINE.alternatives(RULES, input, id).forEach(function (o) {
          var diff = o.chosen ? "Your result" : (o.difference === 0 ? "No change" : (o.difference > 0 ? money(o.difference) + " more" : money(-o.difference) + " less"));
          h += '<label class="choice' + (o.chosen ? " on" : "") + '"><input type="radio" name="sw-' + id + '" data-switch="' + id + '" value="' + o.id + '"' + (o.chosen ? " checked" : "") + '>' +
            '<span><b>' + esc(o.label) + (o.start ? '<span class="tag">Starting choice</span>' : '') + '</b>' + (o.note ? '<small>' + esc(o.note) + '</small>' : '') + '</span>' +
            '<span class="amt"><b>' + money(o.zakat) + '</b><small>' + diff + '</small></span></label>';
        });
        h += '</div>' + sources(rule) + '</div>';
      });
      if (ENGINE.num(e.owedDoubtful)) h += '<p class="help">Doubtful money owed to you (' + money(ENGINE.num(e.owedDoubtful)) + ') is left out. Pay zakat on it when it is received.</p>';

      h += '<div class="nav"><button type="button" class="btn outline" id="back" style="flex:1">Change my figures</button></div>';
      return h;
    }
  };

  // ---------- behaviour ----------
  function render(keepScroll) {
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
    var bad = null;
    app.querySelectorAll("input[type=text]").forEach(function (i) {
      if (i.value.trim() && !/^[\s$\u00a3]*\d[\d,]*(\.\d+)?\s*$/.test(i.value) && !/^\s*\.\d+\s*$/.test(i.value)) bad = bad || i;
    });
    if (bad) { bad.focus(); return "Please use numbers only, for example 1500 or 1,500.50."; }
    return "";
  }

  app.addEventListener("input", function (ev) {
    var t = ev.target;
    if (t.dataset.entry) state.entries[t.dataset.entry] = t.value;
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
    } else if (t.dataset.entry) {
      state.entries[t.dataset.entry] = t.value; save();
    } else if (t.dataset.switch) {
      state.choices[t.dataset.switch] = t.value; save(); render(true);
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
