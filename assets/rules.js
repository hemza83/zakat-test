// THE RULES FILE.
// Every zakat rule the calculator uses lives here and nowhere else.
// The screens and the sums read from this file, so a change is one edit here.
//
// The test every option passed (agreed 1 January 2027, applied 2 January 2027):
//   a named scholar or recognised body has published the opinion, and a US or UK body
//   uses it or it is the stated position of one of the four Sunni schools.
//   No opinion, no selection. The evidence is in the project folder, opinions-research.
//
// For each rule:
//   title      what the visitor sees
//   disputed   true when more than one opinion passed the test. The screen then shows a switch
//              and the label in "label" below.
//   options    the opinions offered.
//   heldBy     on an option: who holds that opinion. link: where the visitor can read it.
//   schools    on an option: the schools that hold it. Other schools see "Outside your school".
//   percent    on an option: the share of the value that is counted under that opinion.
//   ownPercent on an option: the visitor types the percentage. defaultPercent is used until they do.
//   start      the starting choice: one option id, or { byCountry: {US, UK}, bySchool: {...} }.
//              A chosen school wins over the country. The country follows the main national
//              body (US: AMJA and the Fiqh Council. UK: NZF).
//   byFundType on an option: the percentage comes from ukFundTypes below, by what the pot holds
//              (NZF's pension table; 25% when the visitor does not know).
//   footnote   on a rule: a short note shown under its switch.
//   basis      on a rule: a note for whoever maintains this file. Not shown to visitors.
//
// Nothing in this file is a ruling.
(function (root) {
  var RULES = {
    "version": "2027-01-02b",
    "label": "Based on scholarly opinions",
    "numbers": {
      "lunarRate": 0.025,
      "solarRate": 0.02577,
      "nisabGrams": {
        "US": {
          "gold": 85,
          "silver": 595
        },
        "UK": {
          "gold": 87.48,
          "silver": 612.36
        }
      }
    },
    "schools": [
      {
        "id": "none",
        "label": "No school chosen"
      },
      {
        "id": "hanafi",
        "label": "Hanafi"
      },
      {
        "id": "maliki",
        "label": "Maliki"
      },
      {
        "id": "shafii",
        "label": "Shafi\u2019i"
      },
      {
        "id": "hanbali",
        "label": "Hanbali"
      }
    ],
    "rules": {
      "cash": {
        "title": "Cash",
        "disputed": false,
        "options": [
          {
            "id": "full",
            "label": "Counted in full"
          }
        ],
        "start": "full",
        "sources": []
      },
      "bars": {
        "title": "Gold and silver bars and coins",
        "disputed": false,
        "options": [
          {
            "id": "full",
            "label": "Counted in full at today\u2019s price"
          }
        ],
        "start": "full",
        "sources": []
      },
      "jewellery": {
        "title": "Jewellery you wear",
        "question": "Is jewellery you wear counted?",
        "disputed": true,
        "options": [
          {
            "id": "count",
            "label": "Counted",
            "heldBy": "Hanafi school, NZF",
            "link": "https://nzf.org.uk/do-you-pay-zakat-on-metals/",
            "schools": [
              "hanafi"
            ]
          },
          {
            "id": "exempt",
            "label": "Exempt",
            "heldBy": "Maliki, Shafi\u2019i and Hanbali schools, AMJA",
            "link": "https://www.amjaonline.org/fatwa/en/3171/zakat-on-jewelry-worn-at-weddings",
            "schools": [
              "maliki",
              "shafii",
              "hanbali"
            ],
            "note": "When actually worn and not excessive"
          }
        ],
        "start": {
          "byCountry": {
            "US": "exempt",
            "UK": "count"
          },
          "bySchool": {
            "hanafi": "count",
            "maliki": "exempt",
            "shafii": "exempt",
            "hanbali": "exempt"
          }
        },
        "sources": [
          {
            "name": "IslamQA",
            "url": "https://islamqa.info/en/answers/59866"
          }
        ]
      },
      "jewelleryPurity": {
        "title": "Jewellery purity",
        "disputed": false,
        "options": [
          {
            "id": "pure",
            "label": "Only the pure metal is counted. For gold: weight \u00d7 karat \u00f7 24"
          }
        ],
        "start": "pure",
        "sources": []
      },
      "crypto": {
        "title": "Crypto coins",
        "disputed": false,
        "options": [
          {
            "id": "full",
            "label": "Counted at full market value",
            "heldBy": "NZF, SeekersGuidance",
            "link": "https://nzf.org.uk/news/is-there-a-zakat-levy-on-ones-bitcoin-holdings/"
          }
        ],
        "start": "full",
        "sources": [
          {
            "name": "SeekersGuidance",
            "url": "https://seekersguidance.org/answers/zakat/is-zakat-payable-on-cryptocurrencies/"
          }
        ]
      },
      "longTermShares": {
        "title": "Shares and funds held long term",
        "question": "How much of long-term shares and funds is counted?",
        "disputed": true,
        "options": [
          {
            "id": "p25",
            "label": "25% of market value",
            "heldBy": "NZF",
            "link": "https://nzf.org.uk/knowledge/zakat-on-share-investments-determining-a-proxy-for-calculation/",
            "percent": 25,
            "note": "An estimate of the zakatable share"
          },
          {
            "id": "dividends",
            "label": "Dividends only",
            "heldBy": "AMJA, IIFA",
            "link": "https://www.amjaonline.org/fatwa/en/23456/paying-zakat-on-stocks",
            "percent": 0,
            "dividendsOnly": true,
            "note": "When you cannot find the company\u2019s figures. Dividends you received are already in your cash"
          },
          {
            "id": "own",
            "label": "Your own percentage",
            "heldBy": "AAOIFI, Fiqh Council, NZF",
            "link": "https://islamicmarkets.com/publications/zakah-scope-of-standard",
            "note": "Worked out from the company or fund accounts"
          }
        ],
        "start": "p25",
        "sources": [
          {
            "name": "Fiqh Council",
            "url": "https://fiqhcouncil.org/zakah-on-retirement-funds/"
          },
          {
            "name": "IIFA Resolution 28",
            "url": "https://iifa-aifi.org/en/32294.html"
          }
        ]
      },
      "tradingShares": {
        "title": "Shares bought to trade",
        "disputed": false,
        "options": [
          {
            "id": "full",
            "label": "Counted at full market value",
            "heldBy": "IIFA, AAOIFI, NZF",
            "link": "https://joebradford.substack.com/p/zakat-on-stocks-and-investments",
            "percent": 100
          }
        ],
        "start": "full",
        "sources": []
      },
      "vestedShares": {
        "title": "Employer shares that have vested and you still hold",
        "disputed": false,
        "options": [
          {
            "id": "same",
            "label": "Same percentage as long-term shares",
            "heldBy": "NZF",
            "link": "https://nzf.org.uk/knowledge/zakat-on-rsus",
            "followLongTermShares": true
          }
        ],
        "start": "same",
        "sources": []
      },
      "unvestedShares": {
        "title": "Employer shares not yet vested",
        "disputed": false,
        "options": [
          {
            "id": "nothing",
            "label": "Nothing is due until they vest",
            "heldBy": "NZF, Joe Bradford",
            "link": "https://nzf.org.uk/?p=28700",
            "percent": 0
          }
        ],
        "start": "nothing",
        "sources": []
      },
      "sharePlanCash": {
        "title": "Share purchase plan money not yet used to buy shares",
        "disputed": false,
        "basis": "Kept as an exception to the two-source test: one published fatwa, and the only published answer found.",
        "options": [
          {
            "id": "cash",
            "label": "Counted as cash",
            "heldBy": "Mufti Faraz Adam, Darul Fiqh",
            "link": "https://islamqa.org/hanafi/darulfiqh/156590/is-zakat-payable-on-funds-in-a-saye-save-as-you-earn-scheme-for-a-royal-mail-employee/",
            "percent": 100
          }
        ],
        "start": "cash",
        "sources": []
      },
      "stockOptions": {
        "title": "Stock options you can use but have not used",
        "disputed": false,
        "options": [
          {
            "id": "nothing",
            "label": "Nothing until they are used",
            "heldBy": "Joe Bradford, Darul Uloom Deoband",
            "link": "https://islamqa.org/hanafi/darulifta-deoband/27286/should-i-pay-zakat-on-my-right-to-buy-shares-at-50-now/",
            "percent": 0
          }
        ],
        "start": "nothing",
        "sources": []
      },
      "usRetirementLocked": {
        "title": "US 401(k) or IRA, under age 59\u00bd",
        "question": "How much of a 401(k) or IRA is counted before age 59\u00bd?",
        "disputed": true,
        "options": [
          {
            "id": "minusTaxPenalty",
            "label": "Balance minus tax and penalty",
            "heldBy": "AMJA, Fiqh Council",
            "link": "https://amjaonline.org/fatwa/en/23284/zakat-and-the-401k-retirement-plan",
            "takeOff": [
              "tax",
              "penalty"
            ]
          },
          {
            "id": "share",
            "label": "Zakatable share of your funds",
            "heldBy": "Fiqh Council",
            "link": "https://fiqhcouncil.org/zakah-on-retirement-funds/",
            "ownPercent": "retirementSharePct",
            "defaultPercent": 25,
            "note": "An estimate. 25% unless you type your fund\u2019s real figure"
          },
          {
            "id": "nothing",
            "label": "Nothing until it can be withdrawn freely",
            "heldBy": "Joe Bradford, Zakat Foundation of America",
            "link": "https://blog.launchgood.com/posts/do-i-owe-zakat-on-my-401k",
            "percent": 0
          },
          {
            "id": "full",
            "label": "Full balance",
            "heldBy": "ShariahBoard, SeekersGuidance",
            "link": "https://islamqa.org/hanafi/shariahboard/176557/zakat-on-401k-plans/",
            "percent": 100
          }
        ],
        "start": "minusTaxPenalty",
        "sources": [
          {
            "name": "Zakat Foundation of America",
            "url": "https://www.zakat.org/is-zakat-owed-on-401k-plans-and-individual-retirement-accounts-ira"
          },
          {
            "name": "SeekersGuidance",
            "url": "https://seekersguidance.org/answers/zakat/should-i-pay-zakat-on-a-401k-retirement-plan/"
          }
        ]
      },
      "usRothLocked": {
        "title": "Roth IRA or Roth 401(k), under age 59\u00bd",
        "question": "How much of a Roth account is counted before age 59\u00bd?",
        "disputed": true,
        "options": [
          {
            "id": "minusTaxPenalty",
            "label": "Balance minus tax and penalty",
            "heldBy": "AMJA, Fiqh Council",
            "link": "https://amjaonline.org/fatwa/en/23284/zakat-and-the-401k-retirement-plan",
            "takeOff": [
              "tax",
              "penalty"
            ]
          },
          {
            "id": "share",
            "label": "Zakatable share of your funds",
            "heldBy": "Fiqh Council",
            "link": "https://fiqhcouncil.org/zakah-on-retirement-funds/",
            "ownPercent": "retirementSharePct",
            "defaultPercent": 25,
            "note": "An estimate. 25% unless you type your fund\u2019s real figure"
          },
          {
            "id": "nothing",
            "label": "Nothing until it can be withdrawn freely",
            "heldBy": "Joe Bradford, Zakat Foundation of America",
            "link": "https://blog.launchgood.com/posts/do-i-owe-zakat-on-my-401k",
            "percent": 0
          },
          {
            "id": "full",
            "label": "Full balance",
            "heldBy": "ShariahBoard, SeekersGuidance",
            "link": "https://islamqa.org/hanafi/shariahboard/176557/zakat-on-401k-plans/",
            "percent": 100
          },
          {
            "id": "contributions",
            "label": "Your contributions only",
            "heldBy": "Joe Bradford",
            "link": "https://joebradford.net/zakat-on-assets-a-quick-review/",
            "note": "The money you paid in. Gains are not counted before 59\u00bd",
            "contributionsOnly": true
          }
        ],
        "start": "minusTaxPenalty",
        "sources": [
          {
            "name": "Zakat Foundation of America",
            "url": "https://www.zakat.org/is-zakat-owed-on-401k-plans-and-individual-retirement-accounts-ira"
          }
        ]
      },
      "usRetirementOpen": {
        "title": "US 401(k) or IRA at age 59\u00bd or older",
        "question": "How much of a 401(k) or IRA is counted once you can withdraw without penalty?",
        "disputed": true,
        "options": [
          {
            "id": "minusTax",
            "label": "Balance minus tax",
            "heldBy": "AMJA, Fiqh Council",
            "link": "https://amjaonline.org/fatwa/en/23284/zakat-and-the-401k-retirement-plan",
            "takeOff": [
              "tax"
            ],
            "note": "No penalty applies"
          },
          {
            "id": "share",
            "label": "Zakatable share of your funds",
            "heldBy": "Fiqh Council, Joe Bradford",
            "link": "https://fiqhcouncil.org/zakah-on-retirement-funds/",
            "ownPercent": "retirementSharePct",
            "defaultPercent": 25,
            "note": "An estimate. 25% unless you type your fund\u2019s real figure"
          },
          {
            "id": "full",
            "label": "Full balance",
            "heldBy": "ShariahBoard, SeekersGuidance",
            "link": "https://islamqa.org/hanafi/shariahboard/176557/zakat-on-401k-plans/",
            "percent": 100
          }
        ],
        "start": "minusTax",
        "sources": [
          {
            "name": "Zakat Foundation of America",
            "url": "https://www.zakat.org/is-zakat-owed-on-401k-plans-and-individual-retirement-accounts-ira"
          }
        ]
      },
      "ukPotLocked": {
        "title": "UK workplace or personal pension pot",
        "question": "How much of a pension pot is counted before you can access it?",
        "disputed": true,
        "options": [
          {
            "id": "p25",
            "label": "A share of the pot",
            "heldBy": "NZF",
            "link": "https://nzf.org.uk/knowledge/pensions/",
            "byFundType": true,
            "note": "25%, or the figure for what the pot holds"
          },
          {
            "id": "nothing",
            "label": "Nothing until received",
            "heldBy": "Darul Ifta Birmingham, Muslim Aid",
            "link": "https://daruliftabirmingham.co.uk/does-zakat-apply-to-voluntary-pension-contributions-before-it-becomes-accessible/",
            "percent": 0
          }
        ],
        "footnote": "NZF, Islamic Relief UK and others say this zakat is owed each year, but you may keep a record and pay it when you can access the pot.",
        "start": "p25",
        "sources": [
          {
            "name": "Muslim Aid calculator",
            "url": "https://www.muslimaid.org/zakat-calculator/"
          }
        ]
      },
      "ukPotOpen": {
        "title": "UK pension pot once it can be accessed",
        "question": "How much of a pension pot is counted once you can access it?",
        "disputed": true,
        "options": [
          {
            "id": "p25",
            "label": "A share of the pot",
            "heldBy": "NZF",
            "link": "https://nzf.org.uk/knowledge/pensions/",
            "byFundType": true,
            "note": "25%, or the figure for what the pot holds"
          },
          {
            "id": "full",
            "label": "Full pot",
            "heldBy": "Darul Ifta Birmingham",
            "link": "https://daruliftabirmingham.co.uk/home/zakat-on-pension-pot/",
            "percent": 100
          }
        ],
        "start": "p25",
        "sources": [
          {
            "name": "Muslim Aid calculator",
            "url": "https://www.muslimaid.org/zakat-calculator/"
          }
        ]
      },
      "ukFinalSalary": {
        "title": "UK final salary pension",
        "disputed": false,
        "options": [
          {
            "id": "nothing",
            "label": "Nothing until it is paid",
            "heldBy": "NZF, Islamic Relief UK",
            "link": "https://nzf.org.uk/knowledge/pensions/",
            "percent": 0
          }
        ],
        "start": "nothing",
        "sources": []
      },
      "owedReliable": {
        "title": "Money owed to you by someone reliable",
        "question": "When is reliable money owed to you counted?",
        "disputed": true,
        "options": [
          {
            "id": "now",
            "label": "Count it now",
            "heldBy": "IIFA, AMJA, Shafi\u2019i school",
            "link": "https://iifa-aifi.org/en/32192.html"
          },
          {
            "id": "onReceipt",
            "label": "Count it when received",
            "heldBy": "Hanafi and Hanbali schools",
            "link": "https://seekersguidance.org/answers/hanafi-fiqh/which-debts-affect-zakat-for-both-debtor-and-creditor/",
            "note": "Then pay for the past years when it arrives"
          },
          {
            "id": "oneYear",
            "label": "One year only, when received",
            "heldBy": "Maliki school",
            "link": "https://fiqh.islamonline.net/en/zakah-on-debts",
            "note": "For loans you gave. Pay one year\u2019s zakat when the money arrives"
          }
        ],
        "start": {
          "byCountry": {
            "US": "now",
            "UK": "now"
          },
          "bySchool": {
            "hanafi": "onReceipt",
            "hanbali": "onReceipt"
          }
        },
        "sources": [
          {
            "name": "NZF",
            "url": "https://nzf.org.uk/knowledge/debts-owed-to-you/"
          }
        ]
      },
      "owedDoubtful": {
        "title": "Doubtful money owed to you",
        "disputed": false,
        "options": [
          {
            "id": "leaveOut",
            "label": "Left out until it is received. What is due then differs by school",
            "heldBy": "NZF, AMJA",
            "link": "https://nzf.org.uk/knowledge/debts-owed-to-you/"
          }
        ],
        "start": "leaveOut",
        "sources": []
      },
      "bills": {
        "title": "Bills already due",
        "question": "Are bills already due taken off?",
        "disputed": true,
        "options": [
          {
            "id": "deduct",
            "label": "Take them off",
            "heldBy": "NZF, AMJA",
            "link": "https://nzf.org.uk/knowledge-categories/deductible-liabilities"
          },
          {
            "id": "keep",
            "label": "Do not take them off",
            "heldBy": "Shafi\u2019i school",
            "link": "https://islamqa.info/en/answers/120371"
          }
        ],
        "start": {
          "byCountry": {
            "US": "deduct",
            "UK": "deduct"
          },
          "bySchool": {
            "shafii": "keep"
          }
        },
        "sources": [
          {
            "name": "SeekersGuidance",
            "url": "https://seekersguidance.org/answers/zakat/deducting-debts-when-calculating-zakat/"
          }
        ]
      },
      "longTermDebt": {
        "title": "Mortgage, student loan, car finance",
        "question": "How much of a long-term loan is taken off?",
        "disputed": true,
        "options": [
          {
            "id": "oneMonth",
            "label": "One month\u2019s payment",
            "heldBy": "AMJA, Joe Bradford",
            "link": "https://www.amjaonline.org/fatwa/en/21598/how-to-pay-zakat-while-still-paying-off-a-mortgage"
          },
          {
            "id": "twelveMonths",
            "label": "Capital due in the next 12 months",
            "heldBy": "NZF, SeekersGuidance",
            "link": "https://nzf.org.uk/knowledge-categories/deductible-liabilities",
            "note": "Never interest"
          },
          {
            "id": "nothing",
            "label": "Nothing",
            "heldBy": "Shafi\u2019i school",
            "link": "https://islamqa.info/en/answers/120371"
          }
        ],
        "start": {
          "byCountry": {
            "US": "oneMonth",
            "UK": "twelveMonths"
          },
          "bySchool": {
            "shafii": "nothing"
          }
        },
        "sources": [
          {
            "name": "SeekersGuidance",
            "url": "https://seekersguidance.org/answers/hanafi-fiqh/calculating-zakat-with-long-term-debts/"
          }
        ]
      },
      "nisab": {
        "title": "Gold or silver nisab",
        "question": "Which nisab (minimum wealth) applies?",
        "disputed": true,
        "options": [
          {
            "id": "gold",
            "label": "Gold nisab",
            "heldBy": "AMJA, Islamic Relief USA, Zakat Foundation of America",
            "link": "https://www.amjaonline.org/fatwa/en/79050/how-much-is-the-nisab-for-zakat-now"
          },
          {
            "id": "silver",
            "label": "Silver nisab",
            "heldBy": "NZF, Islamic Relief Worldwide, many Hanafi scholars",
            "link": "https://www.nzf.org.uk/nisab"
          }
        ],
        "start": {
          "byCountry": {
            "US": "gold",
            "UK": "silver"
          },
          "bySchool": {
            "hanafi": "silver"
          }
        },
        "sources": [
          {
            "name": "Islamic Relief USA",
            "url": "https://irusa.org/zakat-calculator/"
          },
          {
            "name": "Islamic Relief Worldwide",
            "url": "https://islamic-relief.org/nisab/"
          },
          {
            "name": "SeekersGuidance",
            "url": "https://seekersguidance.org/answers/hanafi-fiqh/which-nisab-value-gold-vs-silver-does-one-use-for-zakat/"
          },
          {
            "name": "Askimam",
            "url": "https://islamqa.org/hanafi/askimam/11275/could-you-please-elaborate-on-what-is-the-nisaab-for-zakaat-where-a-person-has-cash/"
          }
        ]
      },
      "year": {
        "title": "Lunar or solar year",
        "question": "Which year do you count by?",
        "disputed": true,
        "options": [
          {
            "id": "lunar",
            "label": "Lunar year at 2.5%",
            "heldBy": "The four schools, NZF",
            "link": "https://nzf.org.uk/knowledge/can-a-solar-year-be-used-for-zakat-calculation/"
          },
          {
            "id": "solar",
            "label": "Solar year at 2.577%",
            "heldBy": "AAOIFI",
            "link": "https://islamicmarkets.com/publications/zakah-scope-of-standard"
          }
        ],
        "start": "lunar",
        "sources": []
      }
    },
    "ukFundTypes": [
      {
        "id": "",
        "label": "I do not know",
        "percent": 25
      },
      {
        "id": "shares",
        "label": "Shares",
        "percent": 27
      },
      {
        "id": "shariah",
        "label": "Shariah fund",
        "percent": 26
      },
      {
        "id": "mixed",
        "label": "Mixed: shares and bonds",
        "percent": 50
      },
      {
        "id": "property",
        "label": "Property",
        "percent": 15
      },
      {
        "id": "bonds",
        "label": "Bonds, gilts, fixed interest",
        "percent": 100
      },
      {
        "id": "own",
        "label": "I know my own percentage",
        "own": true
      }
    ]
  };

  if (typeof module !== "undefined" && module.exports) module.exports = RULES;
  else root.ZAKAT_RULES = RULES;
})(typeof window !== "undefined" ? window : this);
