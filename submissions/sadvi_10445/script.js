
let sentences = [
    "Welcome to Type Master.",
    "Practice makes you better every day.",
    "JavaScript is fun to learn.",
    "Never stop learning new things.",
    "Success comes from hard work.",
    "Technology makes our lives easier."
];

let words = [
    "apple", "computer", "javascript", "learning",
    "practice", "success", "school", "keyboard",
    "programming", "website", "student", "technology",
    "coding", "future", "knowledge", "development"
];

let textDisplay = document.getElementById("textDisplay");
let typingInput = document.getElementById("typingInput");
let timerDisplay = document.getElementById("timer");
let statusText = document.getElementById("status");

let punctuation = document.getElementById("punctuation");
let numbers = document.getElementById("numbers");

let mode = "time";
let selectedTime = 30;
let selectedWords = 10;

let timeLeft = 30;
let timer = null;
let started = false;
let finished = false;

let targetText = "";
let startTime = 0;
let speedHistory = [];


// GENERATE TEXT

function generateText() {

    if (mode === "time") {

        let randomIndex = Math.floor(Math.random() * sentences.length);
        targetText = sentences[randomIndex];

    } else {

        let selectedWordsList = [];

        for (let i = 0; i < selectedWords; i++) {

            let randomIndex = Math.floor(Math.random() * words.length);

            selectedWordsList.push(words[randomIndex]);
        }

        targetText = selectedWordsList.join(" ");
    }

    if (punctuation.checked) {
        targetText = targetText.replaceAll(".", ",") + ".";
    }

    if (numbers.checked) {
        targetText += " 123 456 789";
    }

    textDisplay.innerHTML = "";

    for (let i = 0; i < targetText.length; i++) {

        let span = document.createElement("span");

        span.textContent = targetText[i];
        span.classList.add("letter");

        textDisplay.appendChild(span);
    }

    updateCursor();
}


// UPDATE CURSOR

function updateCursor() {

    let letters = document.querySelectorAll(".letter");

    letters.forEach(function(letter) {
        letter.classList.remove("active");
    });

    let position = typingInput.value.length;

    if (position < letters.length) {
        letters[position].classList.add("active");
    }
}


// CHECK TYPING

function checkTyping() {

    let typedText = typingInput.value;

    let letters = document.querySelectorAll(".letter");

    letters.forEach(function(letter) {
        letter.classList.remove("correct", "incorrect");
    });

    for (let i = 0; i < typedText.length; i++) {

        if (i >= letters.length) {
            break;
        }

        if (typedText[i] === targetText[i]) {
            letters[i].classList.add("correct");
        } else {
            letters[i].classList.add("incorrect");
        }
    }

    updateCursor();

    if (typedText.length === targetText.length) {
        finishTest();
    }
}


// TIMER DISPLAY

function updateTimerDisplay() {
    timerDisplay.textContent = timeLeft;
}


// START TIMER

function startTimer() {

    timer = setInterval(function() {

        timeLeft--;

        updateTimerDisplay();

        speedHistory.push(typingInput.value.length);

        if (timeLeft <= 0) {
            finishTest();
        }

    }, 1000);
}


// SOUND

function playSound(frequency) {

    try {

        let audio = new AudioContext();
        let oscillator = audio.createOscillator();
        let gain = audio.createGain();

        oscillator.frequency.value = frequency;
        gain.gain.value = 0.04;

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.start();
        oscillator.stop(audio.currentTime + 0.05);

        oscillator.onended = function() {
            audio.close();
        };

    } catch (error) {
        // Sound is optional
    }
}


// TYPING EVENT

typingInput.addEventListener("input", function() {

    if (finished) {
        return;
    }

    if (!started && typingInput.value.length > 0) {

        started = true;
        startTime = Date.now();

        if (mode === "time") {
            startTimer();
        }
    }

    checkTyping();

    playSound(500);

});


// FINISH TEST

function finishTest() {

    if (finished) {
        return;
    }

    finished = true;

    clearInterval(timer);

    typingInput.disabled = true;

    let typedText = typingInput.value;

    let correct = 0;
    let errors = 0;

    for (let i = 0; i < typedText.length; i++) {

        if (typedText[i] === targetText[i]) {
            correct++;
        } else {
            errors++;
        }
    }

    let elapsedTime = started
        ? Math.max((Date.now() - startTime) / 60000, 1 / 60)
        : 0;

    let rawWpm = elapsedTime > 0
        ? (typedText.length / 5) / elapsedTime
        : 0;

    let netWpm = elapsedTime > 0
        ? Math.max(0, ((correct - errors) / 5) / elapsedTime)
        : 0;

    let accuracy = typedText.length > 0
        ? (correct / typedText.length) * 100
        : 0;

    let consistency = 100;

    if (speedHistory.length > 1) {

        let changes = 0;

        for (let i = 1; i < speedHistory.length; i++) {
            changes += Math.abs(speedHistory[i] - speedHistory[i - 1]);
        }

        consistency = Math.max(
            0,
            100 - changes / (speedHistory.length - 1)
        );
    }

    document.getElementById("wpm").textContent = Math.round(netWpm);

    document.getElementById("rawWpm").textContent =
        Math.round(rawWpm);

    document.getElementById("netWpm").textContent =
        Math.round(netWpm);

    document.getElementById("accuracy").textContent =
        accuracy.toFixed(1) + "%";

    document.getElementById("consistency").textContent =
        Math.round(consistency) + "%";


    // PERSONAL BEST

    let best = Number(localStorage.getItem("bestWpm")) || 0;

    if (netWpm > best) {

        best = Math.round(netWpm);

        localStorage.setItem("bestWpm", best);
    }

    document.getElementById("best").textContent =
        "Personal Best: " + best + " WPM";

    statusText.textContent = "Test completed! Great work!";
}


// RESET TEST

function resetTest() {

    clearInterval(timer);

    timeLeft = selectedTime;

    started = false;
    finished = false;

    startTime = 0;
    speedHistory = [];

    typingInput.value = "";
    typingInput.disabled = false;

    updateTimerDisplay();

    document.getElementById("wpm").textContent = "0";
    document.getElementById("accuracy").textContent = "0%";
    document.getElementById("rawWpm").textContent = "0";
    document.getElementById("netWpm").textContent = "0";
    document.getElementById("consistency").textContent = "0%";

    generateText();

    statusText.textContent = "Choose your mode and start typing!";

    typingInput.focus();
}


// MODE BUTTONS

let modeButtons = document.querySelectorAll(".mode-btn");

modeButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        mode = button.dataset.mode;

        modeButtons.forEach(function(btn) {
            btn.classList.remove("selected");
        });

        button.classList.add("selected");

        document.getElementById("timeSettings").classList.toggle(
            "hidden", mode !== "time"
        );

        document.getElementById("wordSettings").classList.toggle(
            "hidden", mode !== "words"
        );

        resetTest();
    });

});


// TIME BUTTONS

let timeButtons = document.querySelectorAll(".time-btn");

timeButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        selectedTime = Number(button.dataset.time);

        timeButtons.forEach(function(btn) {
            btn.classList.remove("selected");
        });

        button.classList.add("selected");

        resetTest();
    });

});


// WORD BUTTONS

let wordButtons = document.querySelectorAll(".word-btn");

wordButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        selectedWords = Number(button.dataset.words);

        wordButtons.forEach(function(btn) {
            btn.classList.remove("selected");
        });

        button.classList.add("selected");

        resetTest();
    });

});


// EXTRA OPTIONS

punctuation.addEventListener("change", resetTest);
numbers.addEventListener("change", resetTest);


// RESTART BUTTON

document.getElementById("resetBtn").addEventListener(
    "click",
    resetTest
);


// THEME SWITCHER

document.getElementById("themeBtn").addEventListener("click", function() {

    document.body.classList.toggle("dark");

});


// KEYBOARD SHORTCUTS

let tabPressed = false;

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {
        event.preventDefault();
        tabPressed = false;
        resetTest();
        return;
    }

    if (event.key === "Tab") {
        tabPressed = true;
        event.preventDefault();
        return;
    }

    if (event.key === "Enter" && tabPressed) {
        event.preventDefault();
        tabPressed = false;
        resetTest();
    }

});


// SHOW SAVED PERSONAL BEST

let savedBest = localStorage.getItem("bestWpm") || 0;

document.getElementById("best").textContent =
    "Personal Best: " + savedBest + " WPM";


// INITIAL SETUP

resetTest();
