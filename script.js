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

let round, score, streak, bestStreak, currentPair, usedPairKeys, answered;

function pairKey(a, b) {
  return [a.name, b.name].sort().join("|");
}

function pickPair() {
  let a, b, key;
  do {
    a = INVENTIONS[Math.floor(Math.random() * INVENTIONS.length)];
    b = INVENTIONS[Math.floor(Math.random() * INVENTIONS.length)];
    key = pairKey(a, b);
  } while (a === b || usedPairKeys.has(key));
  usedPairKeys.add(key);
  // Randomise left/right order
  return Math.random() < 0.5 ? [a, b] : [b, a];
}

function updateHud() {
  document.getElementById("round").textContent = `Round ${Math.min(round, TOTAL_ROUNDS)} / ${TOTAL_ROUNDS}`;
  document.getElementById("score").textContent = `Score: ${score}`;
  document.getElementById("streak").textContent = `Streak: ${streak}`;
  document.getElementById("best-streak").textContent = `Best: ${bestStreak}`;
}

function showRound() {
  answered = false;
  currentPair = pickPair();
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
    document.getElementById("final-score").textContent = `Final score: ${score} / ${TOTAL_ROUNDS}`;
    document.getElementById("final-streak").textContent = `Best streak: ${bestStreak}`;
    return;
  }
  round++;
  showRound();
}

function startGame() {
  round = 1;
  score = 0;
  streak = 0;
  bestStreak = 0;
  usedPairKeys = new Set();
  document.getElementById("game").hidden = false;
  document.getElementById("end-screen").hidden = true;
  showRound();
}

// Pure logic helper exported for Node-based verification (no effect in browser)
function evaluatePick(pair, pickedIndex) {
  const correctItem = pair[0].year < pair[1].year ? pair[0] : pair[1];
  return pair[pickedIndex] === correctItem;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { INVENTIONS, TOTAL_ROUNDS, pairKey, evaluatePick };
}

if (typeof document !== "undefined") {
  document.getElementById("choice-a").addEventListener("click", () => handlePick(0));
  document.getElementById("choice-b").addEventListener("click", () => handlePick(1));
  document.getElementById("next-btn").addEventListener("click", nextRound);
  document.getElementById("play-again-btn").addEventListener("click", startGame);
  startGame();
}
