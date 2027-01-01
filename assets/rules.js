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
//   start      the starting choice. Either one option id, or a choice per school.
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
          { id: "count", label: "Counted", note: "Hanafi school" },
          { id: "exempt", label: "Exempt", note: "Maliki, Shafi\u2019i and Hanbali schools, within what is customary" }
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
          { id: "now", label: "Count it now" },
          { id: "onReceipt", label: "Count it when received", note: "Then pay for the past years when it arrives" }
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
          { id: "deduct", label: "Take them off" },
          { id: "keep", label: "Do not take them off" }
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
          { id: "twelveMonths", label: "Capital due in the next 12 months", note: "Never interest" },
          { id: "nothing", label: "Nothing" },
          { id: "oneMonth", label: "One month\u2019s payment" },
          { id: "fullBalance", label: "Full balance" }
        ],
        start: "twelveMonths",
        sources: [
          { name: "NZF", url: "https://nzf.org.uk/knowledge-categories/deductible-liabilities" },
          { name: "Joe Bradford", url: "https://joebradford.net/zakat-on-assets-a-quick-review/" },
          { name: "FCNA collection", url: "https://fiqhcouncil.org/wp-content/uploads/2022/11/FCNA-Fatwas-Compiled-November-2022.doc.pdf" },
          { name: "IslamQA", url: "https://islamqa.info/en/answers/120371" }
        ]
      },

      nisab: {
        title: "Gold or silver nisab",
        question: "Which nisab (minimum wealth) applies?",
        disputed: true,
        status: "pending",
        signedBy: "",
        options: [
          { id: "gold", label: "Gold nisab", note: "85 g of gold" },
          { id: "silver", label: "Silver nisab", note: "595 g of silver" }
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
          { id: "lunar", label: "Lunar year at 2.5%" },
          { id: "solar", label: "Solar year at 2.577%" }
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
