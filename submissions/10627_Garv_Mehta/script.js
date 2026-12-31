"use strict";

const WORDS = "small steps make steady progress learn something new each day keep your hands relaxed and focus on the words ahead a quiet morning brings fresh ideas practice with patience build good habits take time to think before you begin every little effort helps create a better tomorrow explore the world with an open mind clear thoughts lead to simple solutions share what you know and stay curious read write listen imagine design test improve enjoy the journey light green river bright cloud paper garden window story happy calm travel music book pencil table forest ocean space kind friend house road walk blue warm spring summer winter plant water orange purple yellow silver gentle move work plan dream play smile craft paint draw find flow".split(" ");
const BEST_KEY = "garv-10627-typing-best-v1";
const durationSelect = document.querySelector("#duration");
const input = document.querySelector("#typing-input");
const passage = document.querySelector("#passage");
const timeDisplay = document.querySelector("#time-left");
const wpmDisplay = document.querySelector("#wpm");
const accuracyDisplay = document.querySelector("#accuracy");
const bestDisplay = document.querySelector("#best-wpm");
const statusMessage = document.querySelector("#status");
const results = document.querySelector("#results");
let targetText = "";
let duration = Number(durationSelect.value);
let state = "ready"; // ready -> running -> finished
let startedAt = 0;
let deadline = 0;
let timerId = null;
let characters = [];

function readBest() {
  try {
    const saved = JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
    const value = saved?.[duration];
    return Number.isFinite(value) && value >= 0 ? value : 0;
  } catch { return 0; }
}

function saveBest(wpm) {
  const previous = readBest();
  if (wpm <= previous) return;
  try {
    // Store only supported durations and finite scores.
    let saved;
    try { saved = JSON.parse(localStorage.getItem(BEST_KEY) || "{}"); } catch { saved = {}; }
    const clean = {};
    for (const seconds of [15, 30, 60]) {
      const score = saved?.[seconds];
      if (Number.isFinite(score) && score >= 0) clean[seconds] = score;
    }
    clean[duration] = wpm;
    localStorage.setItem(BEST_KEY, JSON.stringify(clean));
    bestDisplay.textContent = wpm;
  } catch {
    statusMessage.textContent += " Your best score could not be saved in this browser.";
  }
}

function buildPassage() {
  const words = [];
  for (let i = 0; i < 120; i++) words.push(WORDS[Math.floor(Math.random() * WORDS.length)]);
  targetText = words.join(" ");
  document.querySelector("#accessible-passage").textContent = `Text to type: ${targetText}`;
  passage.replaceChildren();
  characters = [];
  // Keep words together while still styling individual characters.
  words.forEach((word, index) => {
    const wordElement = document.createElement("span");
    wordElement.className = "word";
    for (const letter of word) {
      const span = document.createElement("span");
      span.textContent = letter;
      span.className = "character";
      characters.push(span);
      wordElement.append(span);
    }
    passage.append(wordElement);
    if (index < words.length - 1) {
      const space = document.createElement("span");
      space.textContent = " ";
      space.className = "character";
      characters.push(space);
      passage.append(space);
    }
  });
  characters[0].classList.add("current");
  passage.scrollTop = 0;
  input.maxLength = targetText.length;
}

function getStats(elapsedSeconds) {
  const typed = input.value;
  let correct = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === targetText[i]) correct++;
  }
  // A standard word is five characters. Spaces count as characters too.
  const wpm = elapsedSeconds > 0 ? Math.round((correct / 5) / (elapsedSeconds / 60)) : 0;
  const accuracy = typed.length ? Math.round(correct / typed.length * 100) : 100;
  return { wpm, accuracy, correct, typed: typed.length, errors: typed.length - correct };
}

function updateStats(elapsedSeconds) {
  const stats = getStats(elapsedSeconds);
  wpmDisplay.textContent = stats.wpm;
  accuracyDisplay.textContent = stats.accuracy;
  return stats;
}

function paintCharacters() {
  const typed = input.value;
  characters.forEach((span, index) => {
    span.className = "character";
    if (index < typed.length) span.classList.add(typed[index] === targetText[index] ? "correct" : "incorrect");
    if (index === typed.length) span.classList.add("current");
  });
  const active = characters[Math.min(typed.length, characters.length - 1)];
  if (active) active.scrollIntoView({ block: "nearest", inline: "nearest" });
}

function finishTest(elapsedSeconds, reason) {
  if (state !== "running") return;
  state = "finished";
  clearInterval(timerId);
  timerId = null;
  input.disabled = true;
  const stats = updateStats(elapsedSeconds);
  timeDisplay.textContent = Math.max(0, Math.ceil(duration - elapsedSeconds));
  statusMessage.textContent = reason;
  document.querySelector("#result-summary").textContent = `${stats.wpm} WPM · ${stats.accuracy}% accuracy · ${stats.correct} correct characters · ${stats.errors} uncorrected errors · ${elapsedSeconds.toFixed(1)} seconds.`;
  results.hidden = false;
  // Best scores compare full timed sessions of the same duration only.
  if (elapsedSeconds >= duration) saveBest(stats.wpm);
  else statusMessage.textContent += " Early finishes do not update the timed best score.";
  document.querySelector("#results-heading").focus({ preventScroll: true });
}

function tick() {
  if (state !== "running") return;
  const now = performance.now();
  // Measure real elapsed time instead of trusting the interval frequency.
  const remaining = Math.max(0, (deadline - now) / 1000);
  timeDisplay.textContent = Math.ceil(remaining);
  if (remaining === 0) finishTest(duration, "Time is up. Well practiced!");
  else {
    const elapsed = (now - startedAt) / 1000;
    updateStats(elapsed >= 1 ? elapsed : 0);
  }
}

function resetTest(focusInput = true) {
  clearInterval(timerId);
  timerId = null;
  duration = Number(durationSelect.value);
  state = "ready";
  startedAt = 0;
  deadline = 0;
  input.value = "";
  input.disabled = false;
  input.readOnly = false;
  results.hidden = true;
  timeDisplay.textContent = duration;
  wpmDisplay.textContent = "0";
  accuracyDisplay.textContent = "100";
  document.querySelector("#best-duration").textContent = `${duration}S`;
  bestDisplay.textContent = readBest();
  statusMessage.textContent = "Ready when you are.";
  buildPassage();
  if (focusInput) input.focus({ preventScroll: true });
}

// Catch expired sessions before accepting a late edit (e.g. after tab suspension).
input.addEventListener("beforeinput", event => {
  if (state === "running" && performance.now() >= deadline) {
    event.preventDefault();
    finishTest(duration, "Time is up. Well practiced!");
  }
});
input.addEventListener("input", () => {
  if (state === "finished") return;
  if (state === "ready" && input.value.length > 0) {
    state = "running";
    startedAt = performance.now();
    deadline = startedAt + duration * 1000;
    timerId = setInterval(tick, 100);
    statusMessage.textContent = "Test in progress. Keep a steady rhythm.";
  }
  paintCharacters();
  const elapsed = state === "running" ? Math.min(duration, (performance.now() - startedAt) / 1000) : 0;
  // Wait for one second before showing speed to avoid a first-key spike.
  updateStats(elapsed >= 1 ? elapsed : 0);
  if (input.value.length === targetText.length) finishTest(elapsed, "You reached the end of the passage!");
});
input.addEventListener("paste", event => {
  event.preventDefault();
  statusMessage.textContent = "Type the words yourself; pasting is disabled during practice.";
});
input.addEventListener("drop", event => event.preventDefault());
// The passage is one continuous line of text; Backspace still works.
input.addEventListener("keydown", event => {
  if (event.key === "Enter") event.preventDefault();
});
document.querySelector("#restart").addEventListener("click", () => resetTest());
document.querySelector("#try-again").addEventListener("click", () => resetTest());
durationSelect.addEventListener("change", () => resetTest());
document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
resetTest(false);
