#!/usr/bin/env node
// Firstdle exhibit-image fetcher (inc-038, v4 step 2 "Prior Art").
//
// Host-side tooling only — never loaded by the game. Node 18+ (global
// fetch), no npm dependencies. Needs `cwebp` on PATH (libwebp 1.3.2).
//
// Adapted from Claude's fetch_images.js draft (filed at
// ~/workspace/manager/claude-v4-prior-art/scripts/): the licence
// allowlist test, the plain-text credit reduction and the WebP header
// reader are the draft's, as is the suggest -> sources -> fetch flow.
// Changed against the draft, per the adopted standard (PLAN-V3B
// rulings + the inc-038 brief): item ids are the dataset's item NAMES
// (the real dataset has no id field; names are its unique keys);
// images.json is a flat map name -> {file, credit, licence, source};
// the caps are WebP at 480x360 and <= 35 KB per image (the draft's
// 960px / unbounded-size defaults are NOT adopted); files tagged for
// personality rights or trademark-as-subject are refused, as are
// NC / ND / non-free licences. Credits are written from the Commons
// API's own metadata, never typed by hand. No AI-generated images:
// every file comes from Wikimedia Commons.
//
// Usage:
//   node scripts/fetch_images.js --suggest [--only "Name,Name"]
//       Search Commons for the batch items (BATCH below) and write
//       openly licensed candidates to scripts/image-candidates.json.
//   node scripts/fetch_images.js [--force] [--only "Name,Name"]
//       Fetch every pick in scripts/image-sources.json (a flat map of
//       item name -> "File:..." title), convert to img/<slug>.webp
//       under the caps, and rewrite images.json from API metadata.
//   node scripts/fetch_images.js --check
//       Verify images.json against the dataset, the files on disk,
//       the licence allowlist and the size caps. Exits 1 on problems.

"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { INVENTIONS } = require("../script.js");

const ROOT = path.join(__dirname, "..");
const IMAGES_JSON = path.join(ROOT, "images.json");
const SOURCES_JSON = path.join(__dirname, "image-sources.json");
const CANDIDATES_JSON = path.join(__dirname, "image-candidates.json");
const API = "https://commons.wikimedia.org/w/api.php";
const USER_AGENT = "FirstdleImageFetcher/1.1 (https://github.com/MumbleFumble/firstdle)";
// Adopted caps (inc-038): WebP, at most 480x360, at most 35 KB.
const MAX_W = 480, MAX_H = 360, MAX_BYTES = 35 * 1024, MAX_TOTAL_BYTES = 8 * 1024 * 1024; // bank cap raised 5 MB -> 8 MB by the owner, 2026-12-09 (inc-063)
const THUMB_WIDTH = 1024; // download headroom for the crop/resize

// The first batch: every distinct item in the frozen schedule over
// 2026-11-30..2026-12-30 (computed from puzzles.json; all 29 are the
// founding dataset). --only accepts item names outside the batch too.
const BATCH = [
  "Air Conditioning", "Airplane", "Automobile", "Bicycle", "Credit Card",
  "Email", "Helicopter", "Hot Air Balloon", "Internet (ARPANET)", "Laser",
  "Light Bulb", "Microwave Oven", "Mobile Phone", "Personal Computer",
  "Phonograph", "Printing Press", "Radio", "Sewing Machine", "Steam Engine",
  "Steam Locomotive", "Telegraph", "Telephone", "Telescope", "Television",
  "Transistor", "Typewriter", "Video Game Console", "World Wide Web", "iPhone"
];
// Search phrasing for items whose bare name searches badly on Commons.
// Curation data for the host tool only — never read by the game.
const QUERIES = {
  "Air Conditioning": "Willis Carrier air conditioning apparatus",
  "Airplane": "Wright Flyer first airplane",
  "Automobile": "Benz Patent-Motorwagen",
  "Credit Card": "credit card payment",
  "Email": "electronic mail computer terminal",
  "Internet (ARPANET)": "ARPANET computer network 1970s",
  "Laser": "laser beam laboratory",
  "Light Bulb": "incandescent light bulb Edison",
  "Microwave Oven": "microwave oven kitchen",
  "Mobile Phone": "Motorola DynaTAC mobile phone",
  "Personal Computer": "personal computer 1977 Apple II",
  "Phonograph": "Edison phonograph",
  "Printing Press": "Gutenberg printing press",
  "Radio": "vintage radio receiver",
  "Steam Engine": "Newcomen steam engine",
  "Steam Locomotive": "steam locomotive 19th century",
  "Telegraph": "Morse telegraph key",
  "Telephone": "antique telephone Bell",
  "Telescope": "Galileo telescope refractor",
  "Television": "vintage television set",
  "Transistor": "first transistor Bell Labs 1947",
  "Video Game Console": "Magnavox Odyssey console",
  "World Wide Web": "World Wide Web first web server NeXT",
  "iPhone": "iPhone first generation 2007",
  // Batch 2 (inc-050): the uncovered items of 2026-12-02/03, both modes.
  "Compound Microscope": "antique compound microscope brass",
  "Mechanical Calculator": "mechanical calculator arithmometer",
  "Artificial Satellite": "Sputnik 1 satellite",
  "LED": "light emitting diode LED close up",
  "Aspirin": "aspirin tablets Bayer",
  "Vacuum Tube": "vacuum tube valve amplifier",
  "Atomic Clock": "atomic clock laboratory caesium",
  "Solar Cell": "silicon solar cell wafer photovoltaic",
  "Audio Cassette": "compact cassette tape",
  "Dynamic RAM": "random access memory module DIMM",
  "Barcode": "barcode close up label",
  "Spreadsheet": "VisiCalc spreadsheet computer screen",
  "Elevator": "elevator doors interior lift",
  "Bluetooth": "Bluetooth headset wireless",
  "Graphene": "graphene aerogel sample",
  "Braille": "braille book fingers reading",
  "Mechanical Reaper": "McCormick reaper",
  "Bunsen Burner": "Bunsen burner flame laboratory",
  "Internal Combustion Engine": "car engine block motor bay",
  "Celluloid": "celluloid",
  "Barbed Wire": "barbed wire fence close up",
  "Dialysis Machine": "hemodialysis machine patient treatment",
  "Instant Camera": "Polaroid instant camera",
  "Electronic Computer (ENIAC)": "ENIAC computer 1946",
  // Batch 3 window (inc-051): the uncovered items of 2026-12-04..08.
  "Dishwasher": "dishwasher kitchen appliance open",
  "Movie Camera": "Arriflex film camera cinematographer",
  "Electric Generator": "electric generator dynamo machine",
  "Revolver": "revolver handgun Colt",
  "Electromagnet": "lifting magnet scrap crane",
  "Lawn Mower": "petrol lawn mower garden",
  "Escalator": "escalator moving stairs",
  "Diesel Engine": "diesel engine motor",
  "FM Radio": "radio receiver FM tuner vintage",
  "Photocopier": "copier",
  "Frozen Food": "frozen vegetables supermarket freezer",
  "Nylon": "nylon stockings 1940s",
  "Thermometer": "thermometer mercury glass",
  "Fuel Cell": "Apollo fuel cell NASA",
  "Vulcanised Rubber": "tyre tread rubber",
  "Gas Lighting": "gas lamp lit street night",
  "Parachute": "parachute skydiver canopy",
  "Geiger Counter": "Geiger counter radiation detector",
  "Zipper": "zipper",
  "Hovercraft": "hovercraft",
  "Computer Mouse": "computer mouse Engelbart",
  "Hubble Space Telescope": "Hubble servicing mission astronaut",
  "DVD": "DVD disc optical",
  "Insulin": "insulin pen injection",
  "Liquid-Fuel Rocket": "Goddard liquid fuel rocket 1926",
  "Wi-Fi": "wireless router wifi antennas",
  "Barometer": "aneroid barometer",
  "Optical Fibre": "optical fibre fiber optic light",
  "Jet Engine": "jet engine turbojet aircraft",
  "Nuclear Reactor": "nuclear reactor core power plant",
  "Large Hadron Collider": "Large Hadron Collider CERN tunnel",
  "Cultured Meat": "in vitro meat",
  "MRI Scanner": "MRI scanner machine hospital",
  "Compact Disc": "compact disc CD",
  "Marine Chronometer": "marine chronometer",
  "Spinning Jenny": "spinning jenny textile machine museum",
  "Pasteurization": "pasteurization milk plant dairy",
  "ATM": "ATM cash machine bank",
  "Hypodermic Syringe": "hypodermic syringe needle injection",
  "Electron Microscope": "electron microscope laboratory",
  "Tank": "military tank Mark IV First World War",
  "Reusable Rocket": "Falcon 9 rocket landing reusable",
  "mRNA Vaccine": "vaccine vial syringe COVID",
  "Tin Can": "canned food tin open",
  "Safety Lamp": "Davy safety lamp miners",
  "Web Browser": "WorldWideWeb browser NeXT",
  "Google Search": "Google search engine",
  "Band-Aid": "adhesive bandage sticking plaster",
  "GPS": "GPS navigation satellite device",
  "Integrated Circuit": "microchip silicon die",
  "Jeans": "blue jeans denim",
  "Franklin Stove": "Franklin stove cast iron",
  "Bakelite": "Bakelite radio",
  "Pacemaker": "pacemaker cardiac device implant",
  "Photography": "Daguerreotype camera early photography",
  "Induction Motor": "induction motor electric Tesla",
  "Traffic Light": "traffic light signal",
  "Sonar": "sonar submarine control room",
  "Penicillin": "Penicillium mould culture",
  "3D Printing": "3D printer printing object",
  "Neon Lamp": "neon sign night street",
  // Batch 3 (inc-063): the items first appearing after 2026-12-08.
  "Pendulum Clock": "pendulum clock longcase grandfather clock",
  "Pressure Cooker": "pressure cooker kitchen stovetop",
  "Piano": "grand piano concert hall",
  "Sextant": "sextant navigation instrument brass",
  "Lightning Rod": "lightning conductor rod rooftop",
  "Submarine": "submarine surfaced navy vessel",
  "Spinning Mule": "spinning mule textile museum",
  "Power Loom": "power loom weaving mill museum",
  "Cotton Gin": "cotton gin machine museum",
  "Vaccination": "vaccination injection arm syringe",
  "Electric Battery": "voltaic pile battery museum",
  "Steamboat": "steamboat paddle steamer riverboat",
  "Stethoscope": "stethoscope medical",
  "Matches": "matches matchbox matchsticks",
  "Fax Machine": "fax machine office",
  "Safety Pin": "safety pin close up",
  "Bessemer Process": "Bessemer converter steelworks",
  "Dynamite": "dynamite sticks explosives",
  "Steam Turbine": "steam turbine rotor power station",
  "Tabulating Machine": "Hollerith tabulating machine census",
  "Zeppelin": "zeppelin airship",
  "Vacuum Cleaner": "vacuum cleaner upright",
  "Velcro": "velcro hook and loop fastener",
  "Video Cassette Recorder": "VCR video cassette recorder VHS",
  "Kevlar": "Kevlar bulletproof vest",
  "Post-it Note": "Post-it sticky notes",
  "Space Shuttle": "Space Shuttle launch orbiter",
  "Lithium-Ion Battery": "lithium ion battery cells 18650",
  "Bitcoin": "physical bitcoin coin",
  "CRISPR Gene Editing": "CRISPR laboratory research",
  "Quantum Computer": "quantum computer IBM chandelier cryostat",
  "Nuclear Fusion Ignition": "National Ignition Facility target chamber"
};
// Titles that are not recognisable photographs of the item itself.
const BAD_TITLE = /\b(diagram|map|logo|wordmark|trademark|icon|symbol|schematic|chart|graph|poster|sign|flag|coat of arms|timeline|blueprint)\b/i;

// Licences the game may show (the draft's test): CC0, public domain,
// CC BY / CC BY-SA 2.0-4.0. Anything NonCommercial / NoDerivatives,
// fair use, or unrecognised is refused.
const ALLOWED_LICENCE = /^(public domain|pdm|cc0( 1\.0)?|cc by(-sa)? \d(\.\d)?( [a-z]{2,3})?)$/i;
function licenceAllowed(shortName) {
  const s = String(shortName || "").trim();
  return ALLOWED_LICENCE.test(s) && !/\b(nc|nd)\b/i.test(s);
}

// Commons "Artist" metadata is HTML; reduce it to a plain credit line
// (the draft's function).
function plainCredit(html) {
  const text = String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ").trim();
  return (text || "Unknown author").slice(0, 120);
}

// Width/height from a WebP file's header (the draft's function).
function webpSize(buf) {
  if (buf.length < 30 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8 ") return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
  if (chunk === "VP8L") { const b = buf.readUInt32LE(21); return { w: (b & 0x3fff) + 1, h: ((b >>> 14) & 0x3fff) + 1 }; }
  if (chunk === "VP8X") return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
  return null;
}

function slug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch (_) { return fallback; }
}
function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
}
function sortKeys(obj) {
  return Object.fromEntries(Object.keys(obj).sort().map((k) => [k, obj[k]]));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(params) {
  const url = API + "?" + new URLSearchParams({ format: "json", formatversion: "2", ...params });
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`Commons API ${res.status} for ${url}`);
  return res.json();
}

// imageinfo (url, size, licence metadata, restrictions) for File: titles.
async function imageInfo(titles) {
  const data = await api({
    action: "query", titles: titles.join("|"), prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata", iiurlwidth: String(THUMB_WIDTH)
  });
  const out = {};
  for (const page of (data.query && data.query.pages) || []) {
    const info = page.imageinfo && page.imageinfo[0];
    if (!info) continue;
    const meta = info.extmetadata || {};
    const val = (k) => (meta[k] && meta[k].value) || "";
    out[page.title] = {
      title: page.title,
      licence: val("LicenseShortName"),
      credit: plainCredit(val("Artist")),
      restrictions: String(val("Restrictions") || "").trim(),
      source: info.descriptionurl,
      download: info.thumburl || info.url,
      w: info.width, h: info.height, mime: info.mime
    };
  }
  return out;
}

// Category titles for one File: page (used to refuse personality-
// rights and trademark-as-subject files).
async function fileCategories(title) {
  const data = await api({ action: "query", titles: title, prop: "categories", cllimit: "500" });
  const page = ((data.query && data.query.pages) || [])[0];
  return ((page && page.categories) || []).map((c) => c.title);
}
function rightsRefusal(categories, restrictions) {
  if (restrictions) return `restrictions metadata: ${restrictions}`;
  const bad = (categories || []).find((c) => /personal|trademark/i.test(c));
  return bad ? `refused category: ${bad}` : null;
}

// Bake the adopted grade in and encode (inc-039 fix1):
// scripts/grade_image.py (Pillow) crop-fills the download to
// 480x360, applies the light grade, derives the cyanotype variant,
// and writes both WebPs through a quality ladder until each fits
// the cap — writing nothing when no rung fits, so a failure never
// clobbers an existing file. (inc-038 shelled out to cwebp for the
// encode; cwebp was lost to a VM replacement, and Pillow's libwebp
// binding encodes the same format to the same caps.)
function gradeImage(input, colourOut, cyOut, maxBytes) {
  const r = spawnSync("python3", [path.join(__dirname, "grade_image.py"), input, colourOut, cyOut, String(maxBytes || MAX_BYTES)], { encoding: "utf8" });
  if (r.status !== 0 || !fs.existsSync(colourOut) || !fs.existsSync(cyOut)) {
    throw new Error(`grading/encoding failed: ${(r.stdout || "").trim() || (r.stderr || "").trim().split("\n").pop() || "unknown error"}`);
  }
  const dims = webpSize(fs.readFileSync(colourOut)) || { w: 0, h: 0 };
  if (dims.w !== MAX_W || dims.h !== MAX_H) throw new Error(`graded image is ${dims.w}x${dims.h}, expected ${MAX_W}x${MAX_H}`);
  return { ...JSON.parse(r.stdout.trim().split("\n").pop()), w: dims.w, h: dims.h };
}

function parseArgs(argv) {
  const args = { suggest: false, check: false, force: false, only: null, maxBytes: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--suggest") args.suggest = true;
    else if (argv[i] === "--check") args.check = true;
    else if (argv[i] === "--force") args.force = true;
    else if (argv[i] === "--only") args.only = new Set(String(argv[++i] || "").split(",").map((s) => s.trim()).filter(Boolean));
    else if (argv[i] === "--max-bytes") args.maxBytes = Math.max(8192, parseInt(argv[++i], 10) || MAX_BYTES);
  }
  return args;
}

const DATASET_NAMES = new Set(INVENTIONS.map((i) => i.name));

function check() {
  const index = readJson(IMAGES_JSON, null);
  const problems = [];
  if (!index || typeof index !== "object") problems.push("images.json is missing or not an object");
  let total = 0, largest = 0;
  for (const [name, e] of Object.entries(index || {})) {
    if (!DATASET_NAMES.has(name)) problems.push(`${name}: not a dataset item`);
    if (!e.file || !fs.existsSync(path.join(ROOT, e.file))) { problems.push(`${name}: file missing (${e.file})`); continue; }
    const bytes = fs.statSync(path.join(ROOT, e.file)).size;
    total += bytes; largest = Math.max(largest, bytes);
    if (bytes > MAX_BYTES) problems.push(`${name}: ${bytes} B over the ${MAX_BYTES} B cap`);
    const cyFile = e.file.replace(/\.webp$/, "-cy.webp");
    if (!fs.existsSync(path.join(ROOT, cyFile))) problems.push(`${name}: cyanotype variant missing (${cyFile})`);
    else {
      const cyBytes = fs.statSync(path.join(ROOT, cyFile)).size;
      total += cyBytes; largest = Math.max(largest, cyBytes);
      if (cyBytes > MAX_BYTES) problems.push(`${name}: cyanotype ${cyBytes} B over the ${MAX_BYTES} B cap`);
    }
    if (!e.credit || !e.source) problems.push(`${name}: credit/source missing`);
    if (!e.licence || !licenceAllowed(e.licence)) problems.push(`${name}: licence not allowed (${e.licence})`);
  }
  if (total > MAX_TOTAL_BYTES) problems.push(`total ${total} B over the ${MAX_TOTAL_BYTES} B budget`);
  const covered = BATCH.filter((n) => index && index[n]);
  console.log(`${Object.keys(index || {}).length} images; batch coverage ${covered.length}/${BATCH.length}; largest ${largest} B; total ${total} B`);
  problems.forEach((p) => console.log("FAIL  " + p));
  if (problems.length) process.exit(1);
  console.log("PASS  images.json is consistent, licensed and within caps");
}

async function suggest(only) {
  const candidates = readJson(CANDIDATES_JSON, {});
  const names = only ? [...only] : BATCH;
  for (const name of names) {
    const query = QUERIES[name] || name;
    const search = await api({ action: "query", list: "search", srnamespace: "6", srlimit: "10", srsearch: `${query} filetype:bitmap` });
    const titles = ((search.query && search.query.search) || []).map((r) => r.title).filter((t) => !BAD_TITLE.test(t));
    const infos = titles.length ? await imageInfo(titles) : {};
    candidates[name] = titles
      .map((t) => infos[t])
      .filter((c) => c && licenceAllowed(c.licence) && /^image\/(jpeg|png)$/.test(c.mime || ""))
      .map(({ title, licence, credit, w, h, source }) => ({ title, licence, credit, w, h, source }));
    console.log(`${name}: ${candidates[name].length} openly licensed candidates`);
    await sleep(250);
  }
  writeJson(CANDIDATES_JSON, sortKeys(candidates));
  console.log(`Wrote ${path.relative(ROOT, CANDIDATES_JSON)}. Copy chosen titles into ${path.relative(ROOT, SOURCES_JSON)}.`);
}

async function fetchAll({ force, only, maxBytes }) {
  const sources = readJson(SOURCES_JSON, {});
  const index = readJson(IMAGES_JSON, {});
  fs.mkdirSync(path.join(ROOT, "img"), { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "firstdle-img-"));
  let added = 0;
  const failures = [];
  for (const [name, title] of Object.entries(sources)) {
    if (only && !only.has(name)) continue;
    if (!DATASET_NAMES.has(name)) { failures.push(`${name}: not a dataset item`); continue; }
    if (index[name] && !force) continue;
    try {
      const info = (await imageInfo([title]))[title];
      if (!info) throw new Error(`no such Commons file: ${title}`);
      if (!licenceAllowed(info.licence)) throw new Error(`licence not allowed: ${info.licence || "(none)"}`);
      const refusal = rightsRefusal(await fileCategories(title), info.restrictions);
      if (refusal) throw new Error(refusal);
      const res = await fetch(info.download, { headers: { "User-Agent": USER_AGENT } });
      if (!res.ok) throw new Error(`download ${res.status}`);
      const raw = path.join(tmp, slug(name) + ".bin");
      fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
      const file = `img/${slug(name)}.webp`;
      const out = gradeImage(raw, path.join(ROOT, file), path.join(ROOT, `img/${slug(name)}-cy.webp`), maxBytes);
      index[name] = { file, credit: info.credit, licence: info.licence, source: info.source };
      added++;
      console.log(`OK    ${name}  ${out.w}x${out.h}  ${out.colour.bytes} B  q${out.colour.q}  (cy ${out.cy.bytes} B q${out.cy.q})  ${info.licence}  ${info.credit}`);
    } catch (err) {
      failures.push(`${name}: ${err.message}`);
    }
    await sleep(250);
  }
  writeJson(IMAGES_JSON, sortKeys(index));
  fs.rmSync(tmp, { recursive: true, force: true });
  failures.forEach((f) => console.log("FAIL  " + f));
  console.log(`${added} image(s) written. Remember: bump CACHE_NAME in sw.js.`);
  if (failures.length) process.exitCode = 1;
}

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2));
  const run = args.check ? Promise.resolve(check()) : args.suggest ? suggest(args.only) : fetchAll(args);
  run.catch((err) => { console.error(err.message); process.exit(1); });
}

module.exports = { licenceAllowed, plainCredit, webpSize, slug, MAX_BYTES, MAX_TOTAL_BYTES, BATCH };
