// Fetches today's gold and silver prices and the dollar to pound rate, and writes assets/prices.json.
// Run once a day by .github/workflows/prices.yml. No key or account is needed.
// If anything looks wrong, it stops WITHOUT changing the file, so the site keeps the last good dated prices.
import { writeFileSync } from "node:fs";

const GRAMS_PER_TROY_OUNCE = 31.1034768;

async function getJson(url) {
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(url + " answered " + r.status);
  return r.json();
}
function check(name, value, low, high) {
  if (typeof value !== "number" || !isFinite(value) || value < low || value > high) {
    throw new Error(name + " looks wrong: " + value);
  }
  return value;
}
const round = (n, places) => Math.round(n * 10 ** places) / 10 ** places;

const gold = await getJson("https://api.gold-api.com/price/XAU");
const silver = await getJson("https://api.gold-api.com/price/XAG");
const fx = await getJson("https://api.frankfurter.dev/v1/latest?base=USD&symbols=GBP");

const goldUsd = check("gold per gram in dollars", gold.price / GRAMS_PER_TROY_OUNCE, 20, 1000);
const silverUsd = check("silver per gram in dollars", silver.price / GRAMS_PER_TROY_OUNCE, 0.2, 20);
const gbpPerUsd = check("pounds per dollar", fx.rates && fx.rates.GBP, 0.5, 1.2);

const out = {
  date: new Date().toISOString().slice(0, 10),
  source: "gold-api.com for gold and silver, frankfurter.dev (European Central Bank) for the pound",
  gbpPerUsd: round(gbpPerUsd, 4),
  US: { currency: "USD", gold: round(goldUsd, 2), silver: round(silverUsd, 3) },
  UK: { currency: "GBP", gold: round(goldUsd * gbpPerUsd, 2), silver: round(silverUsd * gbpPerUsd, 3) }
};
writeFileSync(new URL("../assets/prices.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
console.log(out);
