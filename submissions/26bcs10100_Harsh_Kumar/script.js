const wordBank = [
    "about", "above", "across", "action", "after", "again", "along", "always",
    "answer", "around", "before", "begin", "better", "branch", "bright", "bring",
    "build", "calm", "center", "change", "clean", "clear", "clock", "close",
    "cloud", "coffee", "common", "course", "create", "daily", "design", "detail",
    "early", "earth", "effort", "energy", "enough", "evening", "family", "faster",
    "focus", "follow", "forest", "fresh", "friend", "future", "garden", "gentle",
    "green", "ground", "growth", "habit", "happy", "heart", "heavy", "honest",
    "house", "ideas", "index", "inside", "island", "keeps", "launch", "learn",
    "letter", "light", "listen", "little", "logic", "maker", "market", "memory",
    "minute", "modern", "moment", "morning", "motion", "music", "nature", "normal",
    "notes", "notice", "number", "office", "orange", "order", "paper", "pencil",
    "people", "phase", "place", "plant", "point", "power", "quiet", "quick",
    "radio", "reach", "ready", "river", "round", "scale", "screen", "search",
    "second", "sense", "sharp", "short", "signal", "simple", "skill", "small",
    "smart", "smooth", "sound", "space", "speed", "spring", "start", "steady",
    "stone", "story", "study", "sunny", "table", "tasks", "teach", "theme",
    "think", "timer", "today", "topic", "track", "train", "travel", "trust",
    "value", "voice", "water", "window", "winter", "world", "write", "yellow"
];

const timeButtons = document.querySelectorAll("#time-buttons .chip-btn");
const restartBtn = document.querySelector("#restart-btn");
const timeValue = document.querySelector("#time-value");
const wpmValue = document.querySelector("#wpm-value");
const accuracyValue = document.querySelector("#accuracy-value");
const promptPanel = document.querySelector("#prompt-panel");
const letterStream = document.querySelector("#letter-stream");
const typeInput = document.querySelector("#type-input");
const resultMsg = document.querySelector("#result-msg");

let duration = 30;
let timeLeft = 30;
let letterNodes = [];
let promptText = "";
let started = false;
let finished = false;
let startedAt = null;
let intervalId = null;

function buildPrompt() {
    const pieces = [];
    for (let i = 0; i < 30; i++) {
        const idx = Math.floor(Math.random() * wordBank.length);
        pieces.push(wordBank[idx]);
    }
    return pieces.join(" ");
}

function drawLetters(text) {
    letterStream.innerHTML = "";
    promptText = text;

    for (let i = 0; i < text.length; i++) {
        const span = document.createElement("span");
        span.className = "letter";
        span.textContent = text[i];
        if (i === 0) span.classList.add("current");
        letterStream.appendChild(span);
    }

    letterNodes = document.querySelectorAll(".letter");
    typeInput.maxLength = text.length;
}

function syncLetters(typed) {
    for (let i = 0; i < letterNodes.length; i++) {
        const node = letterNodes[i];
        node.classList.remove("correct", "incorrect", "current");

        if (i < typed.length) {
            if (typed[i] === node.textContent) {
                node.classList.add("correct");
            } else {
                node.classList.add("incorrect");
            }
        }
    }

    if (typed.length < letterNodes.length) {
        letterNodes[typed.length].classList.add("current");
    }
}

function computeStats(typed) {
    let correct = 0;
    const total = typed.length;

    for (let i = 0; i < total && i < promptText.length; i++) {
        if (typed[i] === promptText[i]) {
            correct++;
        }
    }

    let seconds = 0;
    if (startedAt !== null) {
        if (timeLeft <= 0) {
            seconds = duration;
        } else {
            seconds = Math.max(1, (Date.now() - startedAt) / 1000);
        }
    }

    const wpm = seconds > 0 ? Math.round((correct / 5) / (seconds / 60)) : 0;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    wpmValue.textContent = wpm;
    accuracyValue.textContent = accuracy + "%";

    return { wpm, accuracy };
}

function startSession() {
    started = true;
    startedAt = Date.now();

    intervalId = setInterval(() => {
        timeLeft--;
        timeValue.textContent = timeLeft + "s";
        computeStats(typeInput.value);

        if (timeLeft <= 0) {
            endSession();
        }
    }, 1000);
}

function endSession() {
    if (finished) return;
    finished = true;
    clearInterval(intervalId);
    intervalId = null;
    typeInput.disabled = true;

    const stats = computeStats(typeInput.value);
    resultMsg.textContent = "Test complete! WPM: " + stats.wpm + " | Accuracy: " + stats.accuracy + "%";
    resultMsg.hidden = false;
}

function resetSession() {
    clearInterval(intervalId);
    intervalId = null;
    timeLeft = duration;
    started = false;
    finished = false;
    startedAt = null;

    typeInput.disabled = false;
    typeInput.value = "";
    timeValue.textContent = timeLeft + "s";
    wpmValue.textContent = "0";
    accuracyValue.textContent = "0%";
    resultMsg.textContent = "";
    resultMsg.hidden = true;

    drawLetters(buildPrompt());
    typeInput.focus();
}

timeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        duration = Number(btn.dataset.time);
        timeButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        resetSession();
    });
});

restartBtn.addEventListener("click", resetSession);

promptPanel.addEventListener("click", () => {
    if (!typeInput.disabled) typeInput.focus();
});

typeInput.addEventListener("focus", () => {
    promptPanel.classList.add("is-focused");
});

typeInput.addEventListener("blur", () => {
    promptPanel.classList.remove("is-focused");
});

typeInput.addEventListener("input", () => {
    if (finished) return;
    const val = typeInput.value;
    if (!started && val.length > 0) startSession();

    syncLetters(val);
    computeStats(val);

    if (val.length >= letterNodes.length) {
        endSession();
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        resetSession();
    }
});

document.addEventListener("DOMContentLoaded", resetSession);
