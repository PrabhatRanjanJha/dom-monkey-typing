// Sentences used in the typing test
var sentences = [
    "Welcome to Type Master. Practice typing every day.",
    "Learning JavaScript is fun and useful.",
    "Small steps every day lead to big improvements."
];

var sentenceBox = document.getElementById("sentence");
var inputField = document.getElementById("input-field");
var timerText = document.getElementById("timer");
var wpmText = document.getElementById("wpm");
var accuracyText = document.getElementById("accuracy");
var message = document.getElementById("message");
var resetButton = document.getElementById("reset-button");

var allLetters = [];
var timeLeft = 30;
var timer;
var started = false;
var testFinished = false;
var currentSentence = "";

// Display a sentence using letter spans
function loadSentence() {
    var randomNumber = Math.floor(Math.random() * sentences.length);
    currentSentence = sentences[randomNumber];

    sentenceBox.innerHTML = "";

    for (var i = 0; i < currentSentence.length; i++) {
        var letter = document.createElement("span");
        letter.classList.add("letter");
        letter.textContent = currentSentence[i];
        sentenceBox.appendChild(letter);
    }

    // Select the letters after creating them
    allLetters = document.querySelectorAll(".letter");

    if (allLetters.length > 0) {
        allLetters[0].classList.add("current");
    }
}

// Update letter colours after every input
function updateLetterDetails(input) {
    // Remove old letter states first
    for (var i = 0; i < allLetters.length; i++) {
        allLetters[i].classList.remove("correct");
        allLetters[i].classList.remove("incorrect");
        allLetters[i].classList.remove("current");
    }

    // Check each typed character
    for (var i = 0; i < input.length && i < allLetters.length; i++) {
        if (input[i] === currentSentence[i]) {
            allLetters[i].classList.add("correct");
        } else {
            allLetters[i].classList.add("incorrect");
        }
    }

    // Move the current marker only when a letter is available
    if (input.length < allLetters.length) {
        allLetters[input.length].classList.add("current");
    }
}

// Start the countdown timer
function startTimer() {
    timer = setInterval(function () {
        timeLeft--;
        timerText.textContent = "Time: " + timeLeft + " seconds";

        if (timeLeft <= 0) {
            finishTest();
        }
    }, 1000);
}

// Calculate and display the final results
function finishTest() {
    if (testFinished === true) {
        return;
    }

    testFinished = true;
    clearInterval(timer);
    inputField.disabled = true;

    var typedText = inputField.value;
    var correct = 0;

    for (var i = 0; i < typedText.length && i < currentSentence.length; i++) {
        if (typedText[i] === currentSentence[i]) {
            correct++;
        }
    }

    var totalTyped = typedText.length;
    var wrong = totalTyped - correct;

    var elapsedTime = 30 - timeLeft;
    if (elapsedTime === 0) {
        elapsedTime = 1;
    }

    var minutes = elapsedTime / 60;
    var wpm = Math.round((correct / 5) / minutes);

    var accuracy = 0;
    if (totalTyped > 0) {
        accuracy = Math.round((correct / totalTyped) * 100);
    }

    wpmText.textContent = "WPM: " + wpm;
    accuracyText.textContent = "Accuracy: " + accuracy + "%";
    message.textContent = "Test finished. Incorrect characters: " + wrong;
}

// Track typing
inputField.addEventListener("input", function () {
    if (testFinished === true) {
        return;
    }

    var typedText = inputField.value;

    if (started === false && typedText.length > 0) {
        started = true;
        startTimer();
    }

    updateLetterDetails(typedText);

    // Finish when the complete sentence is typed correctly
    if (typedText === currentSentence) {
        finishTest();
    }
});

// Reset the test and load another sentence
resetButton.addEventListener("click", function () {
    clearInterval(timer);

    timeLeft = 30;
    started = false;
    testFinished = false;

    inputField.value = "";
    inputField.disabled = false;

    timerText.textContent = "Time: 30 seconds";
    wpmText.textContent = "WPM: 0";
    accuracyText.textContent = "Accuracy: 0%";
    message.textContent = "";

    loadSentence();
    inputField.focus();
});

// Highlight the typing area when selected
inputField.addEventListener("focus", function () {
    inputField.style.backgroundColor = "#f2f2f2";
});

inputField.addEventListener("blur", function () {
    inputField.style.backgroundColor = "white";
});

// Load the first sentence when the page opens
document.addEventListener("DOMContentLoaded", function () {
    loadSentence();
});
