const WORDS = "the be of and a to in he have it that for they with as not on she at by this we you do but from or which one would all will there say who make when can more if no man out other so what time up go about than into could state only new year some take come these know see use get like then first any work now may such give over think most even find day also after way many must look before great back through long where much should well people down own just because good each those feel seem how high too place little world very still nation hand old life tell write become here show house both between need mean call develop under last right move thing general school never same another begin while number part turn real leave might want point form off child few small since against ask late home interest large person end open public follow during present without again hold govern around possible head consider word program problem however lead system set order eye plan run keep face fact group play stand increase early course change help line".split(" ");
const AMOUNTS = { time: [15, 30, 60, 120], words: [10, 25, 50, 100] };

const $ = (id) => document.getElementById(id);
const container = $("word-container");
const inputField = $("input-field");
const settings = { mode: "time", amount: 30, punctuation: false, numbers: false };

let allLetters, timerId, startTime, keystrokes, correctKeys, extraKeys, perSecond, previousLength, audio;
let muted = false;

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function makeText() {
  const count = settings.mode === "words" ? settings.amount : 600;
  let capital = settings.punctuation;
  return Array.from({ length: count }, () => {
    let word = pick(WORDS);
    if (settings.numbers && Math.random() < 0.15) word = String(Math.floor(Math.random() * 1000));
    if (capital) word = word[0].toUpperCase() + word.slice(1);
    capital = false;
    if (settings.punctuation && Math.random() < 0.2) {
      const mark = pick([",", ".", "?", "!"]);
      word += mark;
      capital = mark !== ",";
    }
    return word;
  }).join(" ");
}

function renderText(text) {
  container.innerHTML = "";
  // Each word gets its own wrapper so it never breaks across two lines
  text.split(/(?<= )/).forEach((word) => {
    const wordSpan = document.createElement("span");
    wordSpan.className = "word";
    for (const char of word) {
      const letter = document.createElement("span");
      letter.className = "letter";
      letter.textContent = char;
      wordSpan.appendChild(letter);
    }
    container.appendChild(wordSpan);
  });
  allLetters = container.querySelectorAll(".letter");
}

function updateLetterDetails(input) {
  allLetters.forEach((letter, i) => {
    letter.classList.remove("correct", "incorrect");
    if (i < input.length) {
      letter.classList.add(input[i] === letter.textContent ? "correct" : "incorrect");
    }
  });
  moveCaret(input.length);
}

function moveCaret(index) {
  allLetters.forEach((letter) => letter.classList.remove("current"));
  const letter = allLetters[index];
  if (!letter) return;
  letter.classList.add("current");
  container.scrollTop = Math.max(letter.offsetTop - 40, 0);
}

function beep(frequency) {
  if (muted) return;
  // Sound is optional, so a failure here must not stop the typing test
  try {
    audio = audio || new AudioContext();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = frequency;
    gain.gain.value = 0.05;
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.03);
  } catch {}
}

const bestKey = () => `pb-${settings.mode}-${settings.amount}-${settings.punctuation}-${settings.numbers}`;

function readBest() {
  try { return Number(localStorage.getItem(bestKey())) || 0; } catch { return 0; }
}

function showBest() {
  $("best").textContent = `Personal best: ${readBest()} WPM`;
}

function startTimer() {
  startTime = Date.now();
  timerId = setInterval(() => {
    const elapsed = (Date.now() - startTime) / 1000;
    const shown = settings.mode === "time" ? Math.max(Math.ceil(settings.amount - elapsed), 0) : Math.floor(elapsed);
    $("timer").textContent = shown + "s";
    if (settings.mode === "time" && elapsed >= settings.amount) endTest();
  }, 100);
}

function endTest() {
  clearInterval(timerId);
  inputField.disabled = true;

  let seconds = (Date.now() - startTime) / 1000;
  if (settings.mode === "time") seconds = Math.min(seconds, settings.amount);
  const minutes = Math.max(seconds, 1) / 60;

  const correct = container.querySelectorAll(".correct").length;
  const incorrect = container.querySelectorAll(".incorrect").length;
  const raw = Math.round(keystrokes / 5 / minutes);
  const net = Math.round(correct / 5 / minutes);
  const accuracy = keystrokes ? Math.round((correctKeys / keystrokes) * 100) : 0;

  // Consistency: how even your speed was from one second to the next
  const samples = Array.from({ length: Math.max(Math.floor(seconds), 1) }, (_, i) => perSecond[i] || 0);
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  const variance = samples.reduce((a, b) => a + (b - mean) ** 2, 0) / samples.length;
  const consistency = mean ? Math.max(Math.round(100 * (1 - Math.sqrt(variance) / mean)), 0) : 0;

  const results = {
    "Net WPM": net, "Raw WPM": raw, "Accuracy": accuracy + "%",
    "Consistency": consistency + "%", "Correct / Incorrect": `${correct} / ${incorrect}`, "Extra": extraKeys
  };
  $("stats").innerHTML = Object.entries(results)
    .map(([label, value]) => `<p>${label}: <b>${value}</b></p>`)
    .join("");

  if (net > readBest()) {
    try { localStorage.setItem(bestKey(), net); } catch {}
  }
  showBest();
  $("reset-button").focus();
}

function reset() {
  clearInterval(timerId);
  startTime = null;
  keystrokes = correctKeys = extraKeys = previousLength = 0;
  perSecond = [];
  inputField.value = "";
  inputField.disabled = false;
  $("stats").innerHTML = "";
  $("timer").textContent = settings.mode === "time" ? settings.amount + "s" : "0s";
  renderText(makeText());
  renderOptions();
  showBest();
  inputField.focus();
  moveCaret(0);
}

function renderOptions() {
  $("amounts").innerHTML = AMOUNTS[settings.mode]
    .map((n) => `<button class="${n === settings.amount ? "active" : ""}" data-amount="${n}">${n}</button>`)
    .join("");
  document.querySelectorAll(".mode").forEach((b) => b.classList.toggle("active", b.dataset.mode === settings.mode));
  $("punctuation").classList.toggle("active", settings.punctuation);
  $("numbers").classList.toggle("active", settings.numbers);
}

inputField.addEventListener("input", () => {
  const value = inputField.value.slice(0, allLetters.length);
  inputField.value = value;
  if (startTime === null) {
    if (!value) return;
    startTimer();
  }

  if (value.length > previousLength) {
    const i = value.length - 1;
    const expected = allLetters[i].textContent;
    const isRight = value[i] === expected;
    keystrokes++;
    if (isRight) correctKeys++;
    else if (expected === " ") extraKeys++;
    const second = Math.floor((Date.now() - startTime) / 1000);
    perSecond[second] = (perSecond[second] || 0) + 1;
    beep(isRight ? 600 : 180);
  }
  previousLength = value.length;

  updateLetterDetails(value);
  if (value.length === allLetters.length) endTest();
});

inputField.addEventListener("paste", (e) => e.preventDefault());
inputField.addEventListener("focus", () => container.style.opacity = 1);
inputField.addEventListener("blur", () => container.style.opacity = 0.4);
container.addEventListener("click", () => inputField.focus());

// Tab moves focus to Reset and Enter presses it, so only Esc needs code
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") reset();
});

$("reset-button").addEventListener("click", reset);
$("mute").addEventListener("click", () => {
  muted = !muted;
  $("mute").textContent = muted ? "Sound: off" : "Sound: on";
});
document.querySelector("nav").addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  if (button.dataset.mode) {
    settings.mode = button.dataset.mode;
    settings.amount = AMOUNTS[settings.mode][1];
  } else if (button.dataset.amount) {
    settings.amount = Number(button.dataset.amount);
  } else {
    settings[button.id] = !settings[button.id];
  }
  reset();
});
window.addEventListener("resize", () => moveCaret(inputField.value.length));

document.addEventListener("DOMContentLoaded", reset);
