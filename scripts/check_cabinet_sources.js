#!/usr/bin/env node
// Checks that every typed-answer invention in CABINET_EXTRA (script.js)
// has a source record in cabinet-sources.json, and nothing else does.
//
// Host-side tooling only - never loaded by the game. Offline: it does
// not fetch anything. Each record names the Wikipedia article and the
// revision read (https://en.wikipedia.org/?oldid=<revision>), the
// Wikidata item, and where the year came from: "article", "wikidata"
// (with the date property), both, or "approximate" when neither states
// that exact year.
//
// CLI: node scripts/check_cabinet_sources.js
//      one PASS/FAIL line per check; exits 1 if any fails.
"use strict";

const { cabinetCatalogue, INVENTIONS } = require("../script.js");
const sources = require("./cabinet-sources.json");

const BASES = ["article", "wikidata", "article+wikidata", "approximate"];

function checkSources(extra, records) {
  const checks = [];
  const add = (label, bad) => checks.push({ label, pass: bad.length === 0, bad });
  const byName = new Map(records.map((r) => [r.name, r]));
  const extraNames = new Set(extra.map((e) => e.name));
  add("no source record listed twice", records.filter((r) => byName.get(r.name) !== r).map((r) => r.name));
  add("every extra invention has a source record", extra.filter((e) => !byName.has(e.name)).map((e) => e.name));
  add("no source record without an invention", records.filter((r) => !extraNames.has(r.name)).map((r) => r.name));
  add("the year in the game is the year in the source record",
    extra.filter((e) => byName.has(e.name) && byName.get(e.name).year !== e.year)
      .map((e) => `${e.name} ${e.year} vs ${byName.get(e.name).year}`));
  add("each record names an article, a revision, a Wikidata item and a basis",
    records.filter((r) => !r.article || !Number.isInteger(r.revision) || r.revision <= 0 ||
      !/^Q\d+$/.test(r.wikidata || "") || !BASES.includes(r.basis)).map((r) => r.name));
  add("a year no source states is marked approximate; a Wikidata year names its property",
    records.filter((r) => (r.basis === "approximate" && !r.approximate) ||
      (String(r.basis).includes("wikidata") && !/^P\d+$/.test(r.property || ""))).map((r) => r.name));
  return checks;
}

module.exports = { checkSources };

if (require.main === module) {
  const bank = new Set(INVENTIONS.map((i) => i.name));
  const extra = cabinetCatalogue().filter((e) => !bank.has(e.name));
  const checks = checkSources(extra, sources);
  for (const c of checks) {
    console.log(`${c.pass ? "PASS" : "FAIL"}  ${c.label}${c.pass ? "" : ": " + c.bad.slice(0, 8).join(", ") + (c.bad.length > 8 ? ` and ${c.bad.length - 8} more` : "")}`);
  }
  console.log(`${extra.length} extra inventions, ${sources.length} source records`);
  process.exit(checks.every((c) => c.pass) ? 0 : 1);
}
