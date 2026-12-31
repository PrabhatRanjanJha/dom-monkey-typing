const sentences = [
  "Welcome to Type Master. Practice typing every day to get faster.",
  "JavaScript makes web pages interactive using the DOM.",
  "Keep your hands on the home row and focus on accuracy first."
];

const textDisplay = document.getElementById("textDisplay");
const input = document.getElementById("input");
const timerEl = document.getElementById("timer");
const wpmEl = document.getElementById("wpm");
const accuracyEl = document.getElementById("accuracy");
const startBtn = document.getElementById("startBtn");document.addEventListener("DOMContentLoaded", loadSentence);
const resetBtn = document.getElementById("resetBtn");

let spans = [];
let timer = null;
let timeLeft = 30;
let isRunning = false;

function loadSentence() {
  textDisplay.innerHTML = "";
  const text = sentences[Math.floor(Math.random() * sentences.length)];

  for (const ch of text) {
    const span = document.createElement("span");
    span.textContent = ch;
    textDisplay.appendChild(span);
  }

  spans = textDisplay.querySelectorAll("span");
  if (spans.length) spans[0].classList.add("current");
}

function startTest() {
  if (isRunning) return;
  isRunning = true;
  startBtn.disabled = true;

  input.disabled = false;
  input.value = "";
  input.focus();

  timer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = timeLeft;
    if (timeLeft <= 0) endTest();
  }, 1000);
}

function updateLetters() {
  const typed = input.value;
  let correct = 0;

  spans.forEach((span, i) => {
    span.classList.remove("correct", "wrong", "current");

    if (i < typed.length) {
      if (typed[i] === span.textContent) {
        span.classList.add("correct");
        correct++;
      } else {
        span.classList.add("wrong");
      }
    }
  });

  if (typed.length < spans.length) {
    spans[typed.length].classList.add("current");
  } else {
    endTest();
  }

  const acc = typed.length ? Math.round((correct / typed.length) * 100) : 100;
  accuracyEl.textContent = acc + "%";

  const elapsed = 30 - timeLeft;
  const wpm = elapsed > 0 ? Math.round((correct / 5) / (elapsed / 60)) : 0;
  wpmEl.textContent = wpm;
}

function endTest() {
  clearInterval(timer);
  isRunning = false;
  input.disabled = true;
  startBtn.disabled = false;
}

function resetTest() {
  clearInterval(timer);
  isRunning = false;
  timeLeft = 30;
  timerEl.textContent = timeLeft;
  wpmEl.textContent = "0";
  accuracyEl.textContent = "100%";
  input.value = "";
  input.disabled = true;
  startBtn.disabled = false;
  loadSentence();
}

startBtn.addEventListener("click", startTest);
resetBtn.addEventListener("click", resetTest);
input.addEventListener("input", updateLetters);
textDisplay.addEventListener("click", () => {
  if (!input.disabled) input.focus();
});


