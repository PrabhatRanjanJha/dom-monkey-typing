const sentences = [
  "The quick brown fox jumps over the lazy dog.",
  "Practice makes progress when you build every single day.",
  "JavaScript makes web pages dynamic and interactive.",
  "Keep your fingers on the home row and stay focused.",
];

const wordsContainer = document.getElementById("words-container");
const inputField = document.getElementById("input-field");
const typingArea = document.getElementById("typing-area");
const timerDisplay = document.getElementById("timer");
const modeButtons = document.querySelectorAll(".mode-btn");
const statsSection = document.getElementById("stats");
const wpmValue = document.getElementById("wpm-value");
const accuracyValue = document.getElementById("accuracy-value");
const resetBtn = document.getElementById("reset-btn");

let letters = [];
let totalTime = 30;
let timeLeft = 30;
let timer = null;
let started = false;
let finished = false;
let typedCount = 0;

function loadSentence() {
  const text = sentences[Math.floor(Math.random() * sentences.length)];
  wordsContainer.innerHTML = "";

  for (let i = 0; i < text.length; i++) {
    const span = document.createElement("span");
    span.className = "letter";
    span.textContent = text[i];
    if (i === 0) span.classList.add("current");
    wordsContainer.appendChild(span);
  }

  letters = document.querySelectorAll(".letter");
}

function startTimer() {
  if (started || finished) return;
  started = true;

  timer = setInterval(() => {
    timeLeft--;
    timerDisplay.textContent = timeLeft + "s";

    if (timeLeft <= 0) {
      endTest();
    }
  }, 1000);
}

function endTest() {
  clearInterval(timer);
  started = false;
  finished = true;
  inputField.disabled = true;

  let correct = 0;
  for (let i = 0; i < letters.length; i++) {
    if (letters[i].classList.contains("correct")) correct++;
  }

  const minutes = Math.max(totalTime - timeLeft, 1) / 60;
  const wpm = Math.round(correct / 5 / minutes);
  const accuracy =
    typedCount > 0
      ? Math.min(100, Math.round((correct / typedCount) * 100))
      : 0;

  wpmValue.textContent = wpm;
  accuracyValue.textContent = accuracy + "%";
  statsSection.classList.remove("hidden");
}

function updateLetters(value) {
  const limit = Math.min(value.length, letters.length);

  for (let i = 0; i < letters.length; i++) {
    letters[i].classList.remove("correct", "incorrect", "current");
  }

  for (let i = 0; i < limit; i++) {
    if (value[i] === letters[i].textContent) {
      letters[i].classList.add("correct");
    } else {
      letters[i].classList.add("incorrect");
    }
  }

  if (limit < letters.length) {
    letters[limit].classList.add("current");
  } else {
    endTest();
  }
}

function resetGame(seconds = totalTime) {
  clearInterval(timer);
  started = false;
  finished = false;
  typedCount = 0;

  totalTime = seconds;
  timeLeft = seconds;
  timerDisplay.textContent = seconds + "s";

  inputField.value = "";
  inputField.disabled = false;
  statsSection.classList.add("hidden");
  wpmValue.textContent = "0";
  accuracyValue.textContent = "0%";

  loadSentence();
  inputField.focus();
}

document.addEventListener("DOMContentLoaded", () => {
  resetGame(30);
});

inputField.addEventListener("input", (e) => {
  if (finished) return;
  if (!started && inputField.value.length > 0) startTimer();
  if (e.inputType !== "deleteContentBackward" && inputField.value.length > 0)
    typedCount++;
  updateLetters(inputField.value);
});

inputField.addEventListener("keydown", (e) => {
  if (e.key === "Escape") resetGame();
});

inputField.addEventListener("focus", () => {
  typingArea.classList.add("focused");
  typingArea.classList.remove("blurred");
});

inputField.addEventListener("blur", () => {
  typingArea.classList.remove("focused");
  typingArea.classList.add("blurred");
});

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    modeButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    resetGame(Number(btn.dataset.time));
  });
});

resetBtn.addEventListener("click", () => {
  resetGame();
});
