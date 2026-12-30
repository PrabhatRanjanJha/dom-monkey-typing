const textDisplay = document.getElementById("text-display");
const inputField = document.getElementById("input-field");
const timerDisplay = document.getElementById("timer");
const liveWpmDisplay = document.getElementById("live-wpm");
const liveAccuracyDisplay = document.getElementById("live-accuracy");
const statusMessage = document.getElementById("status-message");
const resultsSection = document.getElementById("results");

const paragraphs = [
  "Small steps every day can lead to big changes. Keep learning, stay curious, and enjoy the process.",
  "A good programmer solves problems one step at a time. Practice makes difficult things feel easier.",
  "The best way to improve a skill is to use it regularly. Be patient and focus on making steady progress.",
  "Technology is always changing, so keep exploring new ideas and building useful things with code.",
  "Take your time, read carefully, and trust the work you have put into learning something new."
];

let allLetters = [];
let selectedSeconds = 15;
let timeLeft = selectedSeconds;
let timerId = null;
let testStarted = false;
let testFinished = false;
let startedAt = null;
let typedHistory = [];
let currentText = "";

function makeText() {
  let text = paragraphs[Math.floor(Math.random() * paragraphs.length)];
  const punctuationOn = document.getElementById("punctuation-toggle").checked;
  const numbersOn = document.getElementById("numbers-toggle").checked;

  if (!punctuationOn) text = text.replace(/[.,!?;:]/g, "");
  if (numbersOn) text += " 2026 42 108";
  return text;
}

function renderText() {
  currentText = makeText();
  textDisplay.innerHTML = "";

  for (const character of currentText) {
    const span = document.createElement("span");
    span.classList.add("letter");
    span.textContent = character;
    textDisplay.appendChild(span);
  }

  // Re-select after rendering because the previous spans no longer exist.
  allLetters = document.querySelectorAll(".letter");
  if (allLetters.length > 0) allLetters[0].classList.add("current");
}

function updateLetterDetails(input) {
  const typedCharacters = input.split("");

  // Rebuild the visual state each time. This also cleans up Backspace correctly.
  allLetters.forEach((letter, index) => {
    letter.classList.remove("correct", "incorrect", "current");

    if (index < typedCharacters.length) {
      letter.classList.add(
        typedCharacters[index] === currentText[index] ? "correct" : "incorrect"
      );
    }
  });

  // Do not try to select a previous or next letter when input is empty or complete.
  if (typedCharacters.length > 0 && typedCharacters.length < allLetters.length) {
    allLetters[typedCharacters.length].classList.add("current");
  }
}

function getCounts() {
  const typed = inputField.value;
  let correct = 0;
  let incorrect = 0;

  for (let i = 0; i < typed.length; i++) {
    if (i < currentText.length && typed[i] === currentText[i]) correct++;
    else incorrect++;
  }

  const extra = Math.max(0, typed.length - currentText.length);
  return { correct, incorrect, extra, typed: typed.length };
}

function getAccuracy() {
  const counts = getCounts();
  if (counts.typed === 0) return 100;
  return Math.round((counts.correct / counts.typed) * 100);
}

function getElapsedMinutes() {
  if (!startedAt) return 0;
  return Math.max((Date.now() - startedAt) / 60000, 1 / 60000);
}

function updateLiveStats() {
  const counts = getCounts();
  const minutes = getElapsedMinutes();
  const wpm = testStarted ? Math.round((counts.correct / 5) / minutes) : 0;
  liveWpmDisplay.textContent = wpm;
  liveAccuracyDisplay.textContent = `${getAccuracy()}%`;
}

function startTimer() {
  if (testStarted || testFinished) return;
  testStarted = true;
  startedAt = Date.now();
  statusMessage.textContent = "Test in progress...";

  timerId = setInterval(() => {
    timeLeft--;
    timerDisplay.textContent = timeLeft;

    if (timeLeft <= 0) finishTest();
    else updateLiveStats();
  }, 1000);
}

function finishTest() {
  if (testFinished) return;
  testFinished = true;
  clearInterval(timerId);
  inputField.disabled = true;
  statusMessage.textContent = "Test finished. Check your results below.";

  const counts = getCounts();
  const elapsedMinutes = Math.max((Date.now() - startedAt) / 60000, selectedSeconds / 60000);
  const rawWpm = Math.round((counts.typed / 5) / elapsedMinutes);
  const netWpm = Math.max(0, Math.round((counts.correct / 5) / elapsedMinutes));
  const accuracy = getAccuracy();

  document.getElementById("raw-wpm").textContent = rawWpm;
  document.getElementById("net-wpm").textContent = netWpm;
  document.getElementById("final-accuracy").textContent = `${accuracy}%`;
  document.getElementById("consistency").textContent = calculateConsistency();
  document.getElementById("character-stats").textContent =
    `Characters — correct: ${counts.correct}, incorrect: ${counts.incorrect}, extra: ${counts.extra}`;

  const bestKey = `typeMasterBest_${selectedSeconds}`;
  const previousBest = Number(localStorage.getItem(bestKey) || 0);
  const best = Math.max(previousBest, netWpm);
  localStorage.setItem(bestKey, String(best));
  document.getElementById("personal-best").textContent = `${best} WPM`;

  resultsSection.classList.remove("hidden");
}

function calculateConsistency() {
  if (typedHistory.length < 2) return "—";
  const average = typedHistory.reduce((sum, value) => sum + value, 0) / typedHistory.length;
  const variance = typedHistory.reduce((sum, value) => sum + (value - average) ** 2, 0) / typedHistory.length;
  const deviation = Math.sqrt(variance);
  return `${Math.max(0, Math.round(100 - (deviation / Math.max(average, 1)) * 100))}%`;
}

function resetTest() {
  clearInterval(timerId);
  timerId = null;
  testStarted = false;
  testFinished = false;
  startedAt = null;
  timeLeft = selectedSeconds;
  typedHistory = [];

  timerDisplay.textContent = timeLeft;
  liveWpmDisplay.textContent = "0";
  liveAccuracyDisplay.textContent = "100%";
  inputField.value = "";
  inputField.disabled = false;
  statusMessage.textContent = "The timer starts when you type.";
  resultsSection.classList.add("hidden");

  renderText();
  inputField.focus();
}

inputField.addEventListener("input", () => {
  if (testFinished) return;
  if (inputField.value.length > 0) startTimer();

  updateLetterDetails(inputField.value);
  updateLiveStats();

  // Finish early when the whole displayed text has been typed.
  if (inputField.value.length >= currentText.length) finishTest();
});

inputField.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    resetTest();
  }

  if (event.key === "Tab") {
    event.preventDefault();
    statusMessage.textContent = "Press Enter to restart.";
    inputField.dataset.tabPressed = "true";
  } else if (event.key === "Enter" && inputField.dataset.tabPressed === "true") {
    event.preventDefault();
    delete inputField.dataset.tabPressed;
    resetTest();
  } else {
    delete inputField.dataset.tabPressed;
  }
});

inputField.addEventListener("focus", () => {
  document.querySelector(".test-card").classList.add("focused");
});

inputField.addEventListener("blur", () => {
  document.querySelector(".test-card").classList.remove("focused");
});

document.getElementById("reset-button").addEventListener("click", resetTest);
document.getElementById("try-again-button").addEventListener("click", resetTest);

document.querySelectorAll("[data-seconds]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedSeconds = Number(button.dataset.seconds);
    document.querySelectorAll("[data-seconds]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    resetTest();
  });
});

document.getElementById("theme-select").addEventListener("change", (event) => {
  document.body.dataset.theme = event.target.value;
});

document.getElementById("punctuation-toggle").addEventListener("change", resetTest);
document.getElementById("numbers-toggle").addEventListener("change", resetTest);

document.addEventListener("DOMContentLoaded", () => {
  renderText();
  timerDisplay.textContent = selectedSeconds;
});
