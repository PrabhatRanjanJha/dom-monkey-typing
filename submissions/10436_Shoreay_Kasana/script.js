const textDisplay = document.getElementById("textDisplay");
const typingInput = document.getElementById("typingInput");
const startBtn = document.getElementById("startBtn");
const timerDisplay = document.getElementById("timer");
const wpmDisplay = document.getElementById("wpm");
const accuracyDisplay = document.getElementById("accuracy");
const resultDisplay = document.getElementById("result");

const sampleText = [
    "Practice makes a person better at every skill. Keep learning and never give up.",
    "JavaScript makes websites interactive and helps developers build amazing projects.",
    "The quick brown fox jumps over the lazy dog near the beautiful green forest."
];

let timeLeft = 60;
let timer;
let isRunning = false;
let currentText = "";

function loadText() {
    const randomIndex = Math.floor(Math.random() * sampleText.length);
    currentText = sampleText[randomIndex];

    textDisplay.innerHTML = "";

    currentText.split("").forEach(character => {
        const span = document.createElement("span");
        span.textContent = character;
        textDisplay.appendChild(span);
    });
}

function startTest() {
    clearInterval(timer);

    timeLeft = 60;
    isRunning = true;

    timerDisplay.textContent = timeLeft;
    wpmDisplay.textContent = 0;
    accuracyDisplay.textContent = "100%";
    resultDisplay.textContent = "";

    loadText();

    typingInput.value = "";
    typingInput.disabled = false;
    typingInput.focus();

    startBtn.textContent = "Restart Test";

    timer = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft;

        if (timeLeft <= 0) {
            endTest();
        }
    }, 1000);
}

function checkTyping() {
    if (!isRunning) return;

    const typedText = typingInput.value;
    const characters = textDisplay.querySelectorAll("span");

    let correctCharacters = 0;

    characters.forEach((character, index) => {
        const typedCharacter = typedText[index];

        character.classList.remove("correct", "incorrect");

        if (typedCharacter == null) {
            return;
        }

        if (typedCharacter === currentText[index]) {
            character.classList.add("correct");
            correctCharacters++;
        } else {
            character.classList.add("incorrect");
        }
    });

    const totalTyped = typedText.length;

    const accuracy = totalTyped === 0
        ? 100
        : Math.round((correctCharacters / totalTyped) * 100);

    const elapsedTime = 60 - timeLeft;
    const minutes = elapsedTime / 60;

    const wpm = elapsedTime === 0
        ? 0
        : Math.round((correctCharacters / 5) / minutes);

    accuracyDisplay.textContent = accuracy + "%";
    wpmDisplay.textContent = wpm;

    if (typedText === currentText) {
        endTest();
    }
}

function endTest() {
    clearInterval(timer);
    isRunning = false;

    typingInput.disabled = true;
    startBtn.textContent = "Try Again";

    resultDisplay.textContent =
        "Test completed! Your typing speed: " +
        wpmDisplay.textContent + " WPM";
}

startBtn.addEventListener("click", startTest);

typingInput.addEventListener("input", checkTyping);

loadText();