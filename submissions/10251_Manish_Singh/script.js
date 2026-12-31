const wordBank = "small steps make steady progress when practice feels calm and focused the keys begin to follow your thoughts with every line you find a little more rhythm take a breath trust your hands and let each word arrive at its own pace bright morning light moves across the quiet room a notebook waits beside a cup of tea simple moments bring a sense of balance thoughtful work grows from patience and care keep your eyes ahead and your shoulders loose each attempt is a chance to learn something new".split(" ");
const sessionLength = 60;
const wordsEl = document.querySelector("#words");
const inputEl = document.querySelector("#typing-input");
const timeEl = document.querySelector("#time");
const wpmEl = document.querySelector("#wpm");
const accuracyEl = document.querySelector("#accuracy");
const statusEl = document.querySelector("#status");
const statusDot = document.querySelector(".status-dot");
const restartButton = document.querySelector("#restart");

let words = [];
let wordIndex = 0;
let secondsLeft = sessionLength;
let timerId = null;
let started = false;
let finished = false;
let correctCharacters = 0;
let typedCharacters = 0;

function makeWords() {
  words = Array.from({ length: 120 }, (_, index) => wordBank[(index * 7 + Math.floor(index / wordBank.length)) % wordBank.length]);
}

function renderWords() {
  wordsEl.replaceChildren();
  words.forEach((word, index) => {
    const wordNode = document.createElement("span");
    wordNode.className = `word${index === wordIndex ? " current" : ""}`;
    wordNode.dataset.index = index;
    [...word].forEach((letter) => {
      const letterNode = document.createElement("span");
      letterNode.className = "letter";
      letterNode.textContent = letter;
      wordNode.append(letterNode);
    });
    wordsEl.append(wordNode, document.createTextNode(" "));
  });
}

function updateStats() {
  const elapsed = sessionLength - secondsLeft;
  const minutes = elapsed / 60;
  const wpm = minutes > 0 ? Math.round((correctCharacters / 5) / minutes) : 0;
  const accuracy = typedCharacters ? Math.round((correctCharacters / typedCharacters) * 100) : 100;
  timeEl.textContent = secondsLeft;
  wpmEl.textContent = wpm;
  accuracyEl.textContent = accuracy;
}

function finishSession() {
  clearInterval(timerId);
  timerId = null;
  finished = true;
  inputEl.disabled = true;
  statusEl.textContent = "Session complete — nice work";
  statusDot.classList.remove("active");
  inputEl.placeholder = "Select Start over to try again";
}

function startTimer() {
  if (started) return;
  started = true;
  statusEl.textContent = "Session in progress";
  statusDot.classList.add("active");
  timerId = setInterval(() => {
    secondsLeft -= 1;
    updateStats();
    if (secondsLeft <= 0) finishSession();
  }, 1000);
}

function paintCurrentWord() {
  const current = wordsEl.querySelector(`[data-index="${wordIndex}"]`);
  if (!current) return;
  const typed = inputEl.value;
  [...current.querySelectorAll(".letter")].forEach((letter, index) => {
    letter.classList.toggle("correct", index < typed.length && typed[index] === letter.textContent);
    letter.classList.toggle("incorrect", index < typed.length && typed[index] !== letter.textContent);
  });
}

inputEl.addEventListener("input", () => {
  if (finished) return;
  if (inputEl.value.length) startTimer();
  const typed = inputEl.value;
  const currentWord = words[wordIndex];
  if (typed.endsWith(" ")) {
    const attempt = typed.trim();
    if (!attempt) {
      inputEl.value = "";
      return;
    }
    typedCharacters += attempt.length;
    for (let i = 0; i < attempt.length; i += 1) {
      if (attempt[i] === currentWord[i]) correctCharacters += 1;
    }
    wordIndex = (wordIndex + 1) % words.length;
    inputEl.value = "";
    renderWords();
    updateStats();
    return;
  }
  paintCurrentWord();
});

function resetSession() {
  clearInterval(timerId);
  timerId = null;
  wordIndex = 0;
  secondsLeft = sessionLength;
  started = false;
  finished = false;
  correctCharacters = 0;
  typedCharacters = 0;
  inputEl.value = "";
  inputEl.disabled = false;
  inputEl.placeholder = "Click here and start typing…";
  statusEl.textContent = "Ready when you are";
  statusDot.classList.remove("active");
  makeWords();
  renderWords();
  updateStats();
  inputEl.focus();
}

restartButton.addEventListener("click", resetSession);
resetSession();
