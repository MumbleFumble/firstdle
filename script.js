"use strict";

// Dataset: commonly accepted invention / introduction years.
// All years are distinct to avoid tied pairs; contested items are omitted.
const INVENTIONS = [
  { name: "Printing Press", year: 1440 },
  { name: "Telescope", year: 1608 },
  { name: "Steam Engine", year: 1712 },
  { name: "Hot Air Balloon", year: 1783 },
  { name: "Steam Locomotive", year: 1804 },
  { name: "Bicycle", year: 1817 },
  { name: "Telegraph", year: 1837 },
  { name: "Sewing Machine", year: 1846 },
  { name: "Typewriter", year: 1868 },
  { name: "Telephone", year: 1876 },
  { name: "Phonograph", year: 1877 },
  { name: "Light Bulb", year: 1879 },
  { name: "Automobile", year: 1885 },
  { name: "Radio", year: 1895 },
  { name: "Air Conditioning", year: 1902 },
  { name: "Airplane", year: 1903 },
  { name: "Television", year: 1927 },
  { name: "Helicopter", year: 1939 },
  { name: "Microwave Oven", year: 1946 },
  { name: "Transistor", year: 1947 },
  { name: "Credit Card", year: 1950 },
  { name: "Laser", year: 1960 },
  { name: "Internet (ARPANET)", year: 1969 },
  { name: "Email", year: 1971 },
  { name: "Video Game Console", year: 1972 },
  { name: "Mobile Phone", year: 1973 },
  { name: "Personal Computer", year: 1975 },
  { name: "World Wide Web", year: 1989 },
  { name: "iPhone", year: 2007 }
];

const TOTAL_ROUNDS = 10;

// --- Daily mode: seeded PRNG (mulberry32) seeded from the local calendar date ---

// Small, self-contained PRNG: same seed always yields the same sequence.
function mulberry32(seed) {
  let state = seed >>> 0;
  return function () {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Hash a "YYYY-MM-DD" date string into a 32-bit seed (FNV-1a style).
function seedFromDate(dateString) {
  let hash = 2166136261 >>> 0;
  for (let i = 0; i < dateString.length; i++) {
    hash ^= dateString.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Local calendar date as "YYYY-MM-DD" (not UTC, so the puzzle rolls over at local midnight).
function getTodayDateString(date) {
  const d = date || new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

let round, score, streak, bestStreak, currentPair, usedPairKeys, answered;
let mode = "free"; // "daily" or "free"
let dailyDate = null;
let runPairs = null; // pre-generated pairs for Daily mode; null in Free Play

function pairKey(a, b) {
  return [a.name, b.name].sort().join("|");
}

// Pick a pair using rng (a function returning [0,1), e.g. Math.random or mulberry32()).
// Invariants: never a self-pair, never a pair already used in this run.
// If usedItems (a Set of names) is given, items in it are also rejected —
// Daily generation passes one so no item repeats anywhere within a puzzle.
// Fallback rule (deterministic): if 1000 random attempts find no valid
// pair, scan the dataset in order and take the first two items that are
// not in usedItems and whose pair is not in used. With 29 items and
// 10 pairs (20 items) a valid pair always exists, so generation always
// yields exactly 10 pairs; the fallback only guarantees termination.
function pickPairWithRng(rng, used, usedItems) {
  const itemUsed = item => (usedItems ? usedItems.has(item.name) : false);
  let a = null, b = null, key = null;
  for (let attempt = 0; attempt < 1000; attempt++) {
    const ca = INVENTIONS[Math.floor(rng() * INVENTIONS.length)];
    const cb = INVENTIONS[Math.floor(rng() * INVENTIONS.length)];
    if (ca === cb || itemUsed(ca) || itemUsed(cb)) continue;
    const k = pairKey(ca, cb);
    if (used.has(k)) continue;
    a = ca; b = cb; key = k;
    break;
  }
  if (a === null) {
    const avail = INVENTIONS.filter(item => !itemUsed(item));
    outer:
    for (let i = 0; i < avail.length; i++) {
      for (let j = i + 1; j < avail.length; j++) {
        const k = pairKey(avail[i], avail[j]);
        if (!used.has(k)) { a = avail[i]; b = avail[j]; key = k; break outer; }
      }
    }
  }
  if (a === null) throw new Error("pickPairWithRng: no valid pair available");
  used.add(key);
  if (usedItems) { usedItems.add(a.name); usedItems.add(b.name); }
  // Randomise left/right order
  return rng() < 0.5 ? [a, b] : [b, a];
}

function pickPair() {
  return pickPairWithRng(Math.random, usedPairKeys);
}

// Deterministic Daily run: same date string always yields the same
// TOTAL_ROUNDS pairs in the same order, in any browser / on any reload.
function generateDailyPairs(dateString) {
  const rng = mulberry32(seedFromDate(dateString));
  const used = new Set();
  const usedItems = new Set(); // stronger pair rule: each item at most once per puzzle
  const pairs = [];
  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    pairs.push(pickPairWithRng(rng, used, usedItems));
  }
  return pairs;
}

// --- Frozen daily schedule (puzzles.json) ---
// puzzles.json is a precomputed, frozen mapping of date -> the 10 pairs for
// that date, generated with the seeded algorithm above at freeze time.
// For dates inside the frozen range the Daily puzzle is served from the
// schedule, so later dataset additions/changes cannot reshuffle an
// already-published date. Dates outside the range fall back to the seeded
// generation. If puzzles.json cannot be loaded (e.g. the game was opened
// via file://, where fetch is blocked), the fallback is also the seeded
// generation — note that since inc-007 the seeded generation applies the
// no-item-repeated rule, so a file:// fallback puzzle for a frozen date
// can differ from the frozen one; over HTTP the frozen schedule is served.
let frozenSchedule = null;
let frozenSchedulePromise = null;

function loadFrozenSchedule() {
  if (frozenSchedule) return Promise.resolve(frozenSchedule);
  if (!frozenSchedulePromise) {
    if (typeof fetch === "undefined") return Promise.resolve(null);
    frozenSchedulePromise = fetch("puzzles.json")
      .then(res => (res.ok ? res.json() : null))
      .then(data => { frozenSchedule = data; return data; })
      .catch(() => null);
  }
  return frozenSchedulePromise;
}

// Rebuild playable pairs from frozen entries ([{name, year}, {name, year}]).
// The frozen name/year values are used as stored, not looked up in the
// current dataset, so a frozen puzzle is served exactly as published.
function pairsFromFrozen(entries) {
  return entries.map(([a, b]) => [
    { name: a.name, year: a.year },
    { name: b.name, year: b.year }
  ]);
}

// The pairs the game serves for a Daily date: from the frozen schedule
// when the date is in range and a schedule is provided, else seeded.
function getDailyPairs(dateString, schedule) {
  if (schedule && schedule[dateString]) return pairsFromFrozen(schedule[dateString]);
  return generateDailyPairs(dateString);
}

// --- Daily persistence: results + day streak in localStorage ---
// Key scheme: `firstdle.daily.YYYY-MM-DD` = score (string). No other keys.
// Replay rule: the FIRST result for a day is kept. Replaying the same day's
// daily is allowed, but its score does not overwrite the saved first score.

// Returns the calendar day before dateString ("YYYY-MM-DD"), as "YYYY-MM-DD".
// Builds a local Date from numeric parts (at noon, to sidestep DST edge cases),
// and lets Date handle month/year rollover and leap years.
// [Claude-sourced draft, inc-003 — see report; used unchanged in logic.]
function previousDateString(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  date.setFullYear(y); // guard against the 0-99 => 1900s year mapping
  date.setDate(date.getDate() - 1);
  const yyyy = String(date.getFullYear()).padStart(4, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// Counts consecutive completed days ending today (or yesterday if today isn't done yet).
// savedDateStrings: Array or Set of "YYYY-MM-DD". Returns 0 if neither today nor yesterday is present.
// [Claude-sourced draft, inc-003 — see report; used unchanged in logic.]
function computeDayStreak(savedDateStrings, todayString) {
  const saved = savedDateStrings instanceof Set ? savedDateStrings : new Set(savedDateStrings);
  let cursor = saved.has(todayString) ? todayString : previousDateString(todayString);
  let streak = 0;
  while (saved.has(cursor)) {
    streak++;
    cursor = previousDateString(cursor);
  }
  return streak;
}

const DAILY_KEY_PREFIX = "firstdle.daily.";

function dailyStorageKey(dateString) {
  return DAILY_KEY_PREFIX + dateString;
}

// Save a completed Daily result. First result kept: if a score is already
// saved for this date, nothing is overwritten. Returns true if it saved.
function saveDailyResult(storage, dateString, scoreValue) {
  const key = dailyStorageKey(dateString);
  if (storage.getItem(key) !== null) return false;
  storage.setItem(key, String(scoreValue));
  return true;
}

// All saved daily dates ("YYYY-MM-DD") found in storage.
function getSavedDailyDates(storage) {
  const dates = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && key.startsWith(DAILY_KEY_PREFIX)) {
      dates.push(key.slice(DAILY_KEY_PREFIX.length));
    }
  }
  return dates;
}

function loadDayStreak(storage, todayString) {
  return computeDayStreak(getSavedDailyDates(storage), todayString);
}

// The single entry point the game calls on a completed run:
// Daily results are saved; Free Play results are never saved.
function recordGameResult(storage, gameMode, dateString, scoreValue) {
  if (gameMode !== "daily") return false;
  return saveDailyResult(storage, dateString, scoreValue);
}

// --- Share-result text (Daily only) ---
// Spoiler-free by construction: the text contains only the game name, the
// daily date, the score, and (when > 0) the day streak — never any
// invention names or years from the day's pairs.
function buildShareText(dateString, scoreValue, totalRounds, dayStreak) {
  let text = `Firstdle ${dateString} — ${scoreValue}/${totalRounds}`;
  if (dayStreak > 0) text += ` · Day streak: ${dayStreak}`;
  return text;
}

// Copy via navigator.clipboard where available. Takes the clipboard object
// (or undefined) so the fallback path is testable. Returns true on success,
// false when clipboard is unavailable or the write fails.
async function copyText(text, clipboard) {
  if (!clipboard || typeof clipboard.writeText !== "function") return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch (err) {
    return false;
  }
}

let endDayStreak = 0;

function updateHud() {
  document.getElementById("mode-label").textContent = mode === "daily" ? `Daily: ${dailyDate}` : "Free Play";
  document.getElementById("round").textContent = `Round ${Math.min(round, TOTAL_ROUNDS)} / ${TOTAL_ROUNDS}`;
  document.getElementById("score").textContent = `Score: ${score}`;
  document.getElementById("streak").textContent = `Streak: ${streak}`;
  document.getElementById("best-streak").textContent = `Best: ${bestStreak}`;
}

function showRound() {
  answered = false;
  currentPair = runPairs ? runPairs[round - 1] : pickPair();
  const [a, b] = currentPair;
  const btnA = document.getElementById("choice-a");
  const btnB = document.getElementById("choice-b");
  btnA.textContent = a.name;
  btnB.textContent = b.name;
  btnA.disabled = false;
  btnB.disabled = false;
  btnA.className = "choice";
  btnB.className = "choice";
  document.getElementById("reveal").hidden = true;
  updateHud();
}

function handlePick(pickedIndex) {
  if (answered) return;
  answered = true;
  const [a, b] = currentPair;
  const correctItem = a.year < b.year ? a : b;
  const pickedItem = currentPair[pickedIndex];
  const isCorrect = pickedItem === correctItem;

  if (isCorrect) {
    score++;
    streak++;
    if (streak > bestStreak) bestStreak = streak;
  } else {
    streak = 0;
  }

  const btnA = document.getElementById("choice-a");
  const btnB = document.getElementById("choice-b");
  btnA.disabled = true;
  btnB.disabled = true;
  const correctBtn = correctItem === a ? btnA : btnB;
  const pickedBtn = pickedIndex === 0 ? btnA : btnB;
  correctBtn.classList.add("correct");
  if (!isCorrect) pickedBtn.classList.add("incorrect");

  const gap = Math.abs(a.year - b.year);
  document.getElementById("reveal-result").textContent = isCorrect ? "Correct!" : "Not quite!";
  document.getElementById("reveal-years").textContent = `${a.name}: ${a.year} — ${b.name}: ${b.year}`;
  document.getElementById("reveal-gap").textContent = `${correctItem.name} came first, by ${gap} year${gap === 1 ? "" : "s"}.`;
  document.getElementById("next-btn").textContent = round >= TOTAL_ROUNDS ? "See results" : "Next";
  document.getElementById("reveal").hidden = false;
  updateHud();
}

function nextRound() {
  if (round >= TOTAL_ROUNDS) {
    document.getElementById("game").hidden = true;
    document.getElementById("end-screen").hidden = false;
    if (mode === "daily") {
      recordGameResult(window.localStorage, mode, dailyDate, score);
      endDayStreak = loadDayStreak(window.localStorage, getTodayDateString());
      document.getElementById("final-day-streak").textContent = endDayStreak > 0 ? `Day streak: ${endDayStreak}` : "";
      document.getElementById("share-btn").hidden = false;
    } else {
      endDayStreak = 0;
      document.getElementById("final-day-streak").textContent = "";
      document.getElementById("share-btn").hidden = true;
    }
    document.getElementById("share-status").textContent = "";
    document.getElementById("share-text").hidden = true;
    document.getElementById("final-mode").textContent = mode === "daily" ? `Daily Puzzle — ${dailyDate}` : "";
    document.getElementById("final-score").textContent = `Final score: ${score} / ${TOTAL_ROUNDS}`;
    document.getElementById("final-streak").textContent = `Best streak: ${bestStreak}`;
    return;
  }
  round++;
  showRound();
}

function startGame(selectedMode) {
  mode = selectedMode === "daily" ? "daily" : "free";
  round = 1;
  score = 0;
  streak = 0;
  bestStreak = 0;
  usedPairKeys = new Set();
  if (mode === "daily") {
    dailyDate = getTodayDateString();
    runPairs = null; // set once the frozen schedule has loaded (or fallen back)
  } else {
    dailyDate = null;
    runPairs = null;
  }
  document.getElementById("start-screen").hidden = true;
  document.getElementById("game").hidden = false;
  document.getElementById("end-screen").hidden = true;
  if (mode === "daily") {
    // Serve today's puzzle from the frozen schedule when in range;
    // getDailyPairs falls back to seeded generation otherwise.
    loadFrozenSchedule().then(schedule => {
      if (mode !== "daily") return; // player switched modes while loading
      runPairs = getDailyPairs(dailyDate, schedule);
      runPairs.forEach(([a, b]) => usedPairKeys.add(pairKey(a, b)));
      showRound();
    });
    return; // showRound happens once the schedule resolves
  }
  showRound();
}

async function handleShare() {
  const text = buildShareText(dailyDate, score, TOTAL_ROUNDS, endDayStreak);
  const shareTextEl = document.getElementById("share-text");
  shareTextEl.value = text;
  const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
  const copied = await copyText(text, clipboard);
  if (copied) {
    shareTextEl.hidden = true;
    document.getElementById("share-status").textContent = "Copied to clipboard!";
  } else {
    // Fallback: show the text in a selectable textarea for manual copying.
    shareTextEl.hidden = false;
    shareTextEl.select();
    document.getElementById("share-status").textContent = "Clipboard unavailable — copy the text below:";
  }
}

function showStartScreen() {
  document.getElementById("daily-date").textContent = `Today's puzzle: ${getTodayDateString()}`;
  const dayStreak = loadDayStreak(window.localStorage, getTodayDateString());
  const streakEl = document.getElementById("day-streak");
  streakEl.textContent = dayStreak > 0 ? `Day streak: ${dayStreak}` : "";
  streakEl.hidden = dayStreak <= 0;
  document.getElementById("start-screen").hidden = false;
  document.getElementById("game").hidden = true;
  document.getElementById("end-screen").hidden = true;
}

// Pure logic helper exported for Node-based verification (no effect in browser)
function evaluatePick(pair, pickedIndex) {
  const correctItem = pair[0].year < pair[1].year ? pair[0] : pair[1];
  return pair[pickedIndex] === correctItem;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { INVENTIONS, TOTAL_ROUNDS, pairKey, evaluatePick, mulberry32, seedFromDate, getTodayDateString, pickPairWithRng, generateDailyPairs, loadFrozenSchedule, pairsFromFrozen, getDailyPairs, previousDateString, computeDayStreak, DAILY_KEY_PREFIX, dailyStorageKey, saveDailyResult, getSavedDailyDates, loadDayStreak, recordGameResult, buildShareText, copyText };
}

if (typeof document !== "undefined" && document.getElementById("choice-a")) {
  document.getElementById("choice-a").addEventListener("click", () => handlePick(0));
  document.getElementById("choice-b").addEventListener("click", () => handlePick(1));
  document.getElementById("next-btn").addEventListener("click", nextRound);
  document.getElementById("play-again-btn").addEventListener("click", () => startGame(mode));
  document.getElementById("daily-btn").addEventListener("click", () => startGame("daily"));
  document.getElementById("free-play-btn").addEventListener("click", () => startGame("free"));
  document.getElementById("change-mode-btn").addEventListener("click", showStartScreen);
  document.getElementById("share-btn").addEventListener("click", handleShare);
  showStartScreen();
}
