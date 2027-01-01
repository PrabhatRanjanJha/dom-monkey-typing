const sentences = [
    "The quick brown fox jumps over the lazy dog while the warm morning sun rises slowly.",
    "Practice typing every single day to build steady speed and keep your accuracy high.",
    "Learning to write clean and simple code takes patience, focus, and regular effort.",
    "Good habits are easier to form when you start small and stay consistent each week.",
    "A calm mind helps you solve hard problems faster than rushing through every detail.",
    "Reading books opens doors to new ideas and improves how clearly you express yourself.",
    "Fresh rain tapped softly on the window while the evening sky turned deep orange.",
    "Small projects teach real lessons because you have to fix every bug along the way.",
    "Take a short break after long hours of work so your eyes and hands can relax.",
    "Teamwork works best when everyone listens carefully and shares honest feedback.",
    "Keep your desk tidy and your goals clear so it is easy to start your daily tasks.",
    "Every mistake is useful feedback that shows you what to practice a little more.",
    "Strong coffee and quiet music made the early morning study session feel peaceful.",
    "Simple designs are often easier to understand, maintain, and improve over time.",
    "Focus on typing each letter correctly first and your natural speed will follow."
];

let textDisplay = document.querySelector("#text-display");
let typingBox = document.querySelector("#typing-box");
let inputField = document.querySelector("#input-field");
let timerDisplay = document.querySelector("#timer-display");
let wpmDisplay = document.querySelector("#wpm-display");
let accuracyDisplay = document.querySelector("#accuracy-display");
let resultMessage = document.querySelector("#result-message");
let resetBtn = document.querySelector("#reset-btn");
let modeButtons = document.querySelectorAll(".mode-btn");

let allLetters = [];
let currentSentence = "";
let selectedTime = 30;
let timeLeft = 30;
let timerId = null;
let testStarted = false;
let testFinished = false;
let startTime = null;

function getRandomSentence() {
    if (sentences.length === 1) return sentences[0];
    let nextSentence = sentences[Math.floor(Math.random() * sentences.length)];
    while (nextSentence === currentSentence) {
        nextSentence = sentences[Math.floor(Math.random() * sentences.length)];
    }
    return nextSentence;
}

function renderSentence(text) {
    textDisplay.innerHTML = "";
    currentSentence = text;

    for (let i = 0; i < text.length; i++) {
        let span = document.createElement("span");
        span.classList.add("letter");
        span.textContent = text[i];
        if (i === 0) {
            span.classList.add("current");
        }
        textDisplay.appendChild(span);
    }

    allLetters = document.querySelectorAll(".letter");
    inputField.maxLength = text.length;
}

function updateLetterDetails(input) {
    for (let i = 0; i < allLetters.length; i++) {
        allLetters[i].classList.remove("correct", "incorrect", "current");

        if (i < input.length) {
            if (input[i] === allLetters[i].textContent) {
                allLetters[i].classList.add("correct");
            } else {
                allLetters[i].classList.add("incorrect");
            }
        }
    }

    if (input.length < allLetters.length) {
        allLetters[input.length].classList.add("current");
    }
}

function calculateStats(input) {
    let correctChars = 0;
    let totalTyped = input.length;

    for (let i = 0; i < totalTyped && i < currentSentence.length; i++) {
        if (input[i] === currentSentence[i]) {
            correctChars++;
        }
    }

    let elapsedSeconds = 0;
    if (startTime !== null) {
        if (timeLeft === 0) {
            elapsedSeconds = selectedTime;
        } else {
            elapsedSeconds = Math.max(1, (Date.now() - startTime) / 1000);
        }
    }

    let wpm = elapsedSeconds > 0 ? Math.round((correctChars / 5) / (elapsedSeconds / 60)) : 0;
    let accuracy = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 0;

    wpmDisplay.textContent = wpm;
    accuracyDisplay.textContent = accuracy + "%";

    return { wpm, accuracy };
}

function startTimer() {
    testStarted = true;
    startTime = Date.now();

    timerId = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft + "s";
        calculateStats(inputField.value);

        if (timeLeft <= 0) {
            finishTest();
        }
    }, 1000);
}

function finishTest() {
    if (testFinished) return;
    testFinished = true;
    clearInterval(timerId);
    timerId = null;
    inputField.disabled = true;

    let stats = calculateStats(inputField.value);
    resultMessage.textContent = "Test complete! WPM: " + stats.wpm + " | Accuracy: " + stats.accuracy + "%";
    resultMessage.hidden = false;
}

function resetTest() {
    clearInterval(timerId);
    timerId = null;
    timeLeft = selectedTime;
    testStarted = false;
    testFinished = false;
    startTime = null;

    inputField.disabled = false;
    inputField.value = "";
    timerDisplay.textContent = timeLeft + "s";
    wpmDisplay.textContent = "0";
    accuracyDisplay.textContent = "0%";
    resultMessage.textContent = "";
    resultMessage.hidden = true;

    renderSentence(getRandomSentence());
    inputField.focus();
}

inputField.addEventListener("input", () => {
    if (testFinished) return;

    let inputValue = inputField.value;
    if (!testStarted && inputValue.length > 0) {
        startTimer();
    }

    updateLetterDetails(inputValue);
    calculateStats(inputValue);

    if (inputValue.length >= allLetters.length) {
        finishTest();
    }
});

inputField.addEventListener("focus", () => {
    typingBox.classList.add("focused");
});

inputField.addEventListener("blur", () => {
    typingBox.classList.remove("focused");
});

typingBox.addEventListener("click", () => {
    if (!inputField.disabled) {
        inputField.focus();
    }
});

resetBtn.addEventListener("click", () => {
    resetTest();
});

modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
        selectedTime = Number(button.dataset.time);
        modeButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");
        resetTest();
    });
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        resetTest();
    }
});

document.addEventListener("DOMContentLoaded", () => {
    resetTest();
});
