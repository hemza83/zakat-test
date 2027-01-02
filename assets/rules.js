// THE RULES FILE.
// Every zakat rule the calculator uses lives here and nowhere else.
// The screens and the sums read from this file, so a scholar's change is one edit here.
//
// For each rule:
//   title      what the visitor sees
//   disputed   true when named sources disagree (the screen then shows a switch
//              and the label "Pending scholar review" until status is "signed")
//   status     "agreed"  = agreed by all four Sunni schools
//              "pending" = pending scholar review
//              "signed"  = signed by a named scholar (put the name in signedBy)
//   options    the opinions offered. The first use of "start" picks the starting choice.
//   start      the starting choice. Either one option id, a choice per school,
//              or { byCountry: { US: ..., UK: ... } }.
//   heldBy     on an option: who holds that opinion. link: where the visitor can read it.
//   noNamedScholar  on an option: true when no named scholar was found for it. Not shown to visitors.
//                   It is a note for the reviewing scholar, who should confirm or remove that option.
//   schools    on an option: the schools that hold it. Other schools see "Outside your school".
//   footnote   on a rule: a short note shown under its switch.
//   percent    on an option: the share of the value that is counted under that opinion.
//   sources    links shown to the visitor
//
// Nothing in this file is a ruling. The starting choices are proposals awaiting review.
(function (root) {
  var RULES = {
    version: "2027-01-01",

    numbers: {
      goldNisabGrams: 85,
      silverNisabGrams: 595,
      lunarRate: 0.025,
      solarRate: 0.02577
    },

    schools: [
      { id: "none", label: "No school chosen" },
      { id: "hanafi", label: "Hanafi" },
      { id: "maliki", label: "Maliki" },
      { id: "shafii", label: "Shafi\u2019i" },
      { id: "hanbali", label: "Hanbali" }
    ],

    rules: {
      cash: {
        title: "Cash",
        disputed: false,
        status: "agreed",
        options: [{ id: "full", label: "Counted in full" }],
        start: "full",
        sources: []
      },

      bars: {
        title: "Gold and silver bars and coins",
        disputed: false,
        status: "agreed",
        options: [{ id: "full", label: "Counted in full at today\u2019s price" }],
        start: "full",
        sources: []
      },

      jewellery: {
        title: "Jewellery you wear",
        question: "Is jewellery you wear counted?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "count", heldBy: "Hanafi school", link: "https://islamqa.info/en/answers/59866", schools: ["hanafi"],
            label: "Counted" },
          { id: "exempt", heldBy: "Maliki, Shafi\u2019i and Hanbali schools", link: "https://www.muis.gov.sg/officeofthemufti/Fatwa/Zakat-On-Gold-Jewellery", schools: ["maliki", "shafii", "hanbali"],
            label: "Exempt" }
        ],
        start: { none: "count", hanafi: "count", maliki: "exempt", shafii: "exempt", hanbali: "exempt" },
        sources: [
          { name: "IslamQA", url: "https://islamqa.info/en/answers/59866" },
          { name: "MUIS", url: "https://www.muis.gov.sg/officeofthemufti/Fatwa/Zakat-On-Gold-Jewellery" },
          { name: "Joe Bradford", url: "https://joebradford.net/zakat-on-assets-a-quick-review/" }
        ]
      },

      jewelleryPurity: {
        title: "Jewellery purity",
        disputed: false,
        status: "pending",
        signedBy: "",
        options: [{ id: "pure", label: "Only the pure metal is counted. For gold: weight \u00d7 karat \u00f7 24" }],
        start: "pure",
        sources: []
      },

      crypto: {
        title: "Crypto coins",
        disputed: false,
        status: "pending",
        signedBy: "",
        options: [{ id: "full", label: "Counted at full market value" }],
        start: "full",
        sources: [
          { name: "NZF", url: "https://nzf.org.uk/news/is-there-a-zakat-levy-on-ones-bitcoin-holdings/" },
          { name: "Joe Bradford", url: "https://joebradford.net/zakat-on-assets-a-quick-review/" }
        ]
      },

      owedReliable: {
        title: "Money owed to you by someone reliable",
        question: "When is reliable money owed to you counted?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "now", heldBy: "IIFA", link: "https://iifa-aifi.org/en/32192.html",
            label: "Count it now" },
          { id: "onReceipt", heldBy: "Hanafi school", link: "https://seekersguidance.org/answers/hanafi-fiqh/which-debts-affect-zakat-for-both-debtor-and-creditor/",
            label: "Count it when received", note: "Then pay for the past years when it arrives" },
          { id: "oneYear", heldBy: "Maliki school", link: "https://fiqh.islamonline.net/en/zakah-on-debts",
            label: "One year only, when received", note: "For loans you gave. Pay one year\u2019s zakat when the money arrives" }
        ],
        start: "now",
        sources: [
          { name: "IIFA", url: "https://iifa-aifi.org/en/32192.html" },
          { name: "SeekersGuidance", url: "https://seekersguidance.org/answers/hanafi-fiqh/which-debts-affect-zakat-for-both-debtor-and-creditor/" }
        ]
      },

      owedDoubtful: {
        title: "Doubtful money owed to you",
        disputed: false,
        status: "pending",
        signedBy: "",
        options: [{ id: "leaveOut", label: "Left out. Pay zakat on it when it is received" }],
        start: "leaveOut",
        sources: [
          { name: "IIFA", url: "https://iifa-aifi.org/en/32192.html" },
          { name: "SeekersGuidance", url: "https://seekersguidance.org/answers/hanafi-fiqh/which-debts-affect-zakat-for-both-debtor-and-creditor/" }
        ]
      },

      bills: {
        title: "Bills already due",
        question: "Are bills already due taken off?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "deduct", heldBy: "NZF, Hanafi school", link: "https://nzf.org.uk/knowledge-categories/deductible-liabilities",
            label: "Take them off" },
          { id: "keep", heldBy: "Shafi\u2019i school", link: "https://islamqa.info/en/answers/120371",
            label: "Do not take them off" }
        ],
        start: "deduct",
        sources: [
          { name: "NZF", url: "https://nzf.org.uk/knowledge-categories/deductible-liabilities" },
          { name: "IslamQA", url: "https://islamqa.info/en/answers/120371" }
        ]
      },

      // Mortgage, student loan and car finance all follow this one rule.
      longTermDebt: {
        title: "Mortgage, student loan, car finance",
        question: "How much of a long-term loan is taken off?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "twelveMonths", heldBy: "NZF", link: "https://nzf.org.uk/knowledge-categories/deductible-liabilities",
            label: "Capital due in the next 12 months", note: "Never interest" },
          { id: "nothing", heldBy: "Shafi\u2019i school, modern Saudi scholars", link: "https://islamqa.info/en/answers/120371",
            label: "Nothing" },
          { id: "oneMonth", heldBy: "Joe Bradford", link: "https://joebradford.net/zakat-on-assets-a-quick-review/",
            label: "One month\u2019s payment" },
          { id: "fullBalance", heldBy: "Classical Hanafi texts", link: "https://seekersguidance.org/answers/hanafi-fiqh/which-debts-affect-zakat-for-both-debtor-and-creditor/",
            label: "Full balance" }
        ],
        start: "twelveMonths",
        sources: [
          { name: "NZF", url: "https://nzf.org.uk/knowledge-categories/deductible-liabilities" },
          { name: "Joe Bradford", url: "https://joebradford.net/zakat-on-assets-a-quick-review/" },
          { name: "FCNA collection", url: "https://fiqhcouncil.org/wp-content/uploads/2022/11/FCNA-Fatwas-Compiled-November-2022.doc.pdf" },
          { name: "IslamQA", url: "https://islamqa.info/en/answers/120371" }
        ]
      },

      // ---------- shares and funds ----------
      longTermShares: {
        title: "Shares and funds held long term",
        question: "How much of long-term shares and funds is counted?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "p30", heldBy: "Joe Bradford", link: "https://joebradford.substack.com/p/zakat-on-stocks-and-investments",
            label: "30% of market value", percent: 30 },
          { id: "p25", heldBy: "NZF", link: "https://nzf.org.uk/knowledge/zakat-on-share-investments-determining-a-proxy-for-calculation/",
            label: "25% of market value", percent: 25 },
          { id: "own", heldBy: "AAOIFI, IFG", link: "https://www.islamicfinanceguru.com/articles/how-to-deal-with-zakat-on-your-investments",
            label: "Your own percentage", note: "Worked out from the company or fund accounts" },
          { id: "full", heldBy: "Older Fiqh Council answer", link: "https://fiqhcouncil.org/wp-content/uploads/2022/11/FCNA-Fatwas-Compiled-November-2022.doc.pdf",
            label: "Full market value", percent: 100 }
        ],
        start: { byCountry: { US: "p30", UK: "p25" } },
        sources: [
          { name: "Joe Bradford", url: "https://joebradford.substack.com/p/zakat-on-stocks-and-investments" },
          { name: "NZF", url: "https://nzf.org.uk/knowledge/zakat-on-share-investments-determining-a-proxy-for-calculation/" }
        ]
      },

      tradingShares: {
        title: "Shares bought to trade",
        disputed: false,
        status: "pending",
        signedBy: "",
        options: [{ id: "full", label: "Counted at full market value", percent: 100 }],
        start: "full",
        sources: [{ name: "Joe Bradford", url: "https://joebradford.substack.com/p/zakat-on-stocks-and-investments" }]
      },

      // ---------- employer shares ----------
      vestedShares: {
        title: "Employer shares that have vested and you still hold",
        question: "How much of vested employer shares is counted?",
        disputed: true,
        status: "pending",
        signedBy: "",
        // followLongTermShares: true  = uses whatever is chosen for long-term shares
        //                       false = stays at the country's starting percentage
        options: [
          { id: "same", heldBy: "NZF", link: "https://nzf.org.uk/knowledge/zakat-on-rsus",
            label: "Same percentage as long-term shares", followLongTermShares: true },
          { id: "full", heldBy: "HalalWallet blog", link: "https://www.halalwallet.us/blog/zakat-on-rsus-and-espp-2026", noNamedScholar: true,
            label: "Full market value", percent: 100 }
        ],
        start: "same",
        sources: [
          { name: "NZF", url: "https://nzf.org.uk/knowledge/zakat-on-rsus" },
          { name: "HalalWallet", url: "https://www.halalwallet.us/blog/zakat-on-rsus-and-espp-2026" }
        ]
      },

      unvestedShares: {
        title: "Employer shares not yet vested",
        disputed: false,
        status: "pending",
        signedBy: "",
        options: [{ id: "nothing", label: "Nothing is due until they vest", percent: 0 }],
        start: "nothing",
        sources: [{ name: "NZF", url: "https://nzf.org.uk/?p=28700" }]
      },

      sharePlanCash: {
        title: "Share purchase plan money not yet used to buy shares",
        question: "Is share purchase plan money counted before shares are bought?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "cash", heldBy: "HalalWallet blog", link: "https://www.halalwallet.us/blog/zakat-on-rsus-and-espp-2026", noNamedScholar: true,
            label: "Count it as cash", percent: 100 },
          { id: "nothing", noNamedScholar: true,
            label: "Nothing until shares are bought", percent: 0 }
        ],
        start: "cash",
        sources: [{ name: "HalalWallet (no named scholar)", url: "https://www.halalwallet.us/blog/zakat-on-rsus-and-espp-2026" }]
      },

      stockOptions: {
        title: "Stock options you can use but have not used",
        question: "Is the gain on usable stock options counted?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "nothing", heldBy: "AMJA", link: "https://www.amjaonline.org/fatwa/en/83282/zakat-on-stock-options",
            label: "Nothing", percent: 0 },
          { id: "gain", noNamedScholar: true,
            label: "Count the gain", percent: 100, note: "Market price minus your price" }
        ],
        start: "nothing",
        sources: [{ name: "AMJA", url: "https://www.amjaonline.org/fatwa/en/83282/zakat-on-stock-options" }]
      },

      // ---------- US retirement accounts ----------
      usRetirementLocked: {
        title: "US 401(k) or IRA, under age 59\u00bd",
        question: "How much of a 401(k) or IRA is counted before age 59\u00bd?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "share", heldBy: "Fiqh Council", link: "https://fiqhcouncil.org/zakah-on-retirement-funds/",
            label: "30% of the balance", percent: 30, note: "No tax or penalty taken off" },
          { id: "nothing", heldBy: "Joe Bradford", link: "https://blog.launchgood.com/posts/do-i-owe-zakat-on-my-401k",
            label: "Nothing until it can be withdrawn freely", percent: 0 },
          { id: "minusTaxPenalty", heldBy: "AMJA, Fiqh Council", link: "https://amjaonline.org/fatwa/en/23284/zakat-and-the-401k-retirement-plan",
            label: "Balance minus tax and penalty", takeOff: ["tax", "penalty"] },
          { id: "full", heldBy: "Older Fiqh Council answer", link: "https://fiqhcouncil.org/wp-content/uploads/2022/11/FCNA-Fatwas-Compiled-November-2022.doc.pdf",
            label: "Full balance", percent: 100 }
        ],
        start: "share",
        sources: [
          { name: "FCNA", url: "https://fiqhcouncil.org/zakah-on-retirement-funds/" },
          { name: "Joe Bradford via LaunchGood", url: "https://blog.launchgood.com/posts/do-i-owe-zakat-on-my-401k" },
          { name: "AMJA", url: "https://amjaonline.org/fatwa/en/23284/zakat-and-the-401k-retirement-plan" }
        ]
      },

      // Roth accounts before 59\u00bd get the same opinions as other accounts, plus contributions only.
      usRothLocked: {
        title: "Roth IRA or Roth 401(k), under age 59\u00bd",
        question: "How much of a Roth account is counted before age 59\u00bd?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "share", heldBy: "Fiqh Council", link: "https://fiqhcouncil.org/zakah-on-retirement-funds/",
            label: "30% of the balance", percent: 30, note: "No tax or penalty taken off" },
          { id: "nothing", heldBy: "Joe Bradford", link: "https://blog.launchgood.com/posts/do-i-owe-zakat-on-my-401k",
            label: "Nothing until it can be withdrawn freely", percent: 0 },
          { id: "minusTaxPenalty", heldBy: "AMJA, Fiqh Council", link: "https://amjaonline.org/fatwa/en/23284/zakat-and-the-401k-retirement-plan",
            label: "Balance minus tax and penalty", takeOff: ["tax", "penalty"] },
          { id: "full", heldBy: "Older Fiqh Council answer", link: "https://fiqhcouncil.org/wp-content/uploads/2022/11/FCNA-Fatwas-Compiled-November-2022.doc.pdf",
            label: "Full balance", percent: 100 },
          { id: "contributions", heldBy: "Joe Bradford, Zakat Foundation of America", link: "https://joebradford.net/zakat-on-assets-a-quick-review/",
            label: "Your contributions only", note: "The money you paid in. Gains are not counted before 59\u00bd", contributionsOnly: true }
        ],
        start: "share",
        sources: [
          { name: "FCNA", url: "https://fiqhcouncil.org/zakah-on-retirement-funds/" },
          { name: "Joe Bradford via LaunchGood", url: "https://blog.launchgood.com/posts/do-i-owe-zakat-on-my-401k" },
          { name: "AMJA", url: "https://amjaonline.org/fatwa/en/23284/zakat-and-the-401k-retirement-plan" }
        ]
      },

      usRetirementOpen: {
        title: "US 401(k) or IRA at age 59\u00bd or older",
        question: "How much of a 401(k) or IRA is counted once you can withdraw without penalty?",
        disputed: true,
        status: "pending",
        signedBy: "",
        basis: "Set by the owner on 31 December 2026",
        options: [
          { id: "share", noNamedScholar: true,
            label: "30% of the balance", percent: 30 },
          { id: "minusTax", heldBy: "AMJA", link: "https://amjaonline.org/fatwa/en/23284/zakat-and-the-401k-retirement-plan",
            label: "Balance minus tax", takeOff: ["tax"], note: "No penalty applies" },
          { id: "full", heldBy: "Older Fiqh Council answer", link: "https://fiqhcouncil.org/wp-content/uploads/2022/11/FCNA-Fatwas-Compiled-November-2022.doc.pdf",
            label: "Full balance", percent: 100 }
        ],
        start: "share",
        sources: [
          { name: "FCNA", url: "https://fiqhcouncil.org/zakah-on-retirement-funds/" },
          { name: "AMJA", url: "https://amjaonline.org/fatwa/en/23284/zakat-and-the-401k-retirement-plan" }
        ]
      },

      // ---------- UK pensions ----------
      ukPotLocked: {
        title: "UK workplace or personal pension pot",
        question: "How much of a pension pot is counted before you can access it?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "p25", heldBy: "NZF", link: "https://nzf.org.uk/zakat-on-pension",
            label: "25% of the pot", percent: 25 },
          { id: "nothing", noNamedScholar: true,
            label: "Nothing until received", percent: 0 },
          { id: "p40", heldBy: "IFG", link: "https://www.islamicfinanceguru.com/articles/how-to-deal-with-zakat-on-your-investments",
            label: "40% of the pot", percent: 40 },
          { id: "full", noNamedScholar: true,
            label: "Full pot", percent: 100 }
        ],
        footnote: "NZF, Islamic Relief UK and others say this zakat is owed each year, but you may keep a record and pay it when you can access the pot.",
        start: "p25",
        sources: [
          { name: "NZF", url: "https://nzf.org.uk/zakat-on-pension" },
          { name: "IFG", url: "https://www.islamicfinanceguru.com/articles/how-to-deal-with-zakat-on-your-investments" }
        ]
      },

      ukPotOpen: {
        title: "UK pension pot once it can be accessed",
        question: "How much of a pension pot is counted once you can access it?",
        disputed: true,
        status: "pending",
        signedBy: "",
        basis: "Set by the owner on 31 December 2026",
        options: [
          { id: "p25", noNamedScholar: true,
            label: "25% of the pot", percent: 25 },
          { id: "p40", heldBy: "IFG", link: "https://www.islamicfinanceguru.com/articles/how-to-deal-with-zakat-on-your-investments",
            label: "40% of the pot", percent: 40 },
          { id: "full", noNamedScholar: true,
            label: "Full pot", percent: 100 }
        ],
        start: "p25",
        sources: [
          { name: "NZF", url: "https://nzf.org.uk/zakat-on-pension" },
          { name: "IFG", url: "https://www.islamicfinanceguru.com/articles/how-to-deal-with-zakat-on-your-investments" }
        ]
      },

      ukFinalSalary: {
        title: "UK final salary pension",
        disputed: false,
        status: "pending",
        signedBy: "",
        options: [{ id: "nothing", label: "Nothing until it is paid", percent: 0 }],
        start: "nothing",
        sources: [{ name: "NZF", url: "https://nzf.org.uk/zakat-on-pension" }]
      },

      nisab: {
        title: "Gold or silver nisab",
        question: "Which nisab (minimum wealth) applies?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "gold", heldBy: "Most bodies, some Hanafi scholars",
            label: "Gold nisab", note: "85 g of gold" },
          { id: "silver", heldBy: "Many Hanafi scholars", link: "https://islamqa.org/hanafi/askimam/11190/which-nisaab-of-zakaat-to-use/",
            label: "Silver nisab", note: "595 g of silver" }
        ],
        start: { none: "gold", hanafi: "silver", maliki: "gold", shafii: "gold", hanbali: "gold" },
        sources: [
          { name: "SeekersGuidance", url: "https://seekersguidance.org/answers/hanafi-fiqh/which-nisab-value-gold-vs-silver-does-one-use-for-zakat/" },
          { name: "Askimam", url: "https://islamqa.org/hanafi/askimam/11190/which-nisaab-of-zakaat-to-use/" }
        ]
      },

      year: {
        title: "Lunar or solar year",
        question: "Which year do you count by?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "lunar", heldBy: "Classical rule, NZF", link: "https://nzf.org.uk/knowledge/can-a-solar-year-be-used-for-zakat-calculation/",
            label: "Lunar year at 2.5%" },
          { id: "solar", heldBy: "AAOIFI", link: "https://islamicmarkets.com/publications/zakah-scope-of-standard",
            label: "Solar year at 2.577%" }
        ],
        start: "lunar",
        sources: [
          { name: "NZF", url: "https://nzf.org.uk/knowledge/can-a-solar-year-be-used-for-zakat-calculation/" }
        ]
      }
    }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = RULES;
  else root.ZAKAT_RULES = RULES;
})(typeof window !== "undefined" ? window : this);
