let quoteBox = document.getElementById("quote");
let input = document.getElementById("input");
let timeText = document.getElementById("time");
let wpmText = document.getElementById("wpm");
let accuracyText = document.getElementById("accuracy");
let resultText = document.getElementById("result");

let sentences = [
  "The quick brown fox jumps over the lazy dog.",
  "Practice typing every day to get faster and better.",
  "JavaScript helps us make simple and fun web pages.",
  "Always write clean code that is easy to understand."
];

let timeLeft = 30;
let timer = null;
let started = false;
let currentText = "";

function loadQuote() {
  let index = Math.floor(Math.random() * sentences.length);
  currentText = sentences[index];
  quoteBox.innerHTML = "";

  for (let i = 0; i < currentText.length; i++) {
    let span = document.createElement("span");
    span.textContent = currentText[i];
    quoteBox.appendChild(span);
  }
}

function startTimer() {
  timer = setInterval(function () {
    timeLeft--;
    timeText.textContent = timeLeft;
    updateStats();

    if (timeLeft === 0) {
      clearInterval(timer);
      input.disabled = true;
      resultText.textContent = "Time is up!";
    }
  }, 1000);
}

function updateStats() {
  let typed = input.value;
  let correct = 0;

  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === currentText[i]) {
      correct++;
    }
  }

  let acc = 100;
  if (typed.length > 0) {
    acc = Math.round((correct / typed.length) * 100);
  }
  accuracyText.textContent = acc;

  let secondsUsed = 30 - timeLeft;
  if (secondsUsed > 0) {
    let wpm = Math.round((correct / 5) / (secondsUsed / 60));
    wpmText.textContent = wpm;
  }
}

input.addEventListener("input", function () {
  if (!started) {
    started = true;
    startTimer();
  }

  let typed = input.value;
  let spans = quoteBox.querySelectorAll("span");

  for (let i = 0; i < spans.length; i++) {
    spans[i].className = "";

    if (i < typed.length) {
      if (typed[i] === spans[i].textContent) {
        spans[i].className = "right";
      } else {
        spans[i].className = "wrong";
      }
    }
  }

  updateStats();

  if (typed.length >= currentText.length) {
    clearInterval(timer);
    input.disabled = true;
    resultText.textContent = "Done! Great job.";
  }
});

function resetTest() {
  clearInterval(timer);
  timer = null;
  started = false;
  timeLeft = 30;

  timeText.textContent = 30;
  wpmText.textContent = 0;
  accuracyText.textContent = 100;
  resultText.textContent = "";

  input.value = "";
  input.disabled = false;

  loadQuote();
  input.focus();
}

loadQuote();
