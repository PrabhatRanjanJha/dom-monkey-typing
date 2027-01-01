// Sentences to type
const quotes = [
    "There lived a certain man in Russia long ago, He was big and strong , in his eyes a flaming glow. Most people looked at him with terror and with fear, but to Moscow chicks he was such a lovely dear.",
    "Ra-Ra-Rasputin, lover of the Russian Queen, there was a cat that really was gone, Ra-Ra-Rasputin Russia's greatest love machine. it was a shame how he carried on!",
    "She was more like a beauty queen from a moview scene. I said, \"Don't mind but what do you mean I'm the one?\"",
    "As I turn up the collar on, my favorite winter coat, this wind is blowing my mind",
    "That's why I want you to know! I'm starting with the man in the mirror. I'm asking him to change his ways, and no message could've been any clearer if you wanna make the world a better place take a look at yourself and make a change!",
    "Lately I've been, I've been losing sleep dreaming about the things that we could be. Lately, I've been, I've been praying hard, said no more counting dollars, we'll be counting stars, yeah we'll be counting stars",
    "Cuz this is thriller, thriller night, and no one's gonna save you from the beat about to strike. you know its thriller, thriller night. You're fighting for your life inside a killer, thriller tonight, yeah!",
    "Yeah, It's been a ride...I guess I had to go to that place to get to this one. Now some of you might still be in that place; If you're trying to get out just follow me, I'll get you there",
    "I can hear the drummer drumming, in the trumpet, someone's trying to summon someone I know something's coming but I'm running from it to be standing at the summit and plummet how come it wasn't what I thought, was it? Too good to be true, have nothing, get it all, but too much of it then lose it again. ",
    "Waiting for ya to turn the corner so he can corner ya; You're a goner he's onto ya; Out the corner of his cornea, he just saw you run",
    "His palms are sweaty, knees weak arms are heavy, vomit on his sweater already, mom's spaghetti, he's nervous but on the surface he looks calm and ready to drop bombs but he keeps on forgetting what he wrote down the whole crowd goes so loud he opens his mouth but the words won't come out he's choking now everybody's joking now, the clock's run out",
    "Venom! I got that adrenaline momentum And I'm not knowin' when I'm; Ever gonna slow up and I'm; Ready to snap any moment I'm Thinkin' it's time to go get 'em; They ain't gonna know what hit 'em When they get bit with the..."
];

const container = document.querySelector("div"); // the div holding the letters
const inputField = document.querySelector("#input-field");

// Create the timer, stats and reset button (so the HTML stays the same)
const timerText = document.querySelector("#timer");
const modeButtons = document.querySelectorAll(".mode");

// Your HTML has no stats line or Reset button, so JS creates them
const statsText = document.createElement("p");
const resetButton = document.createElement("button");
resetButton.textContent = "Reset";
inputField.after(resetButton);
timerText.after(statsText);

let duration = 30;

modeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        duration = Number(button.dataset.time);
        restartTest(); // same quote
        inputField.focus();
    });
});


let allLetters = [];
let timeLeft = 30;
let timer = null;   // null means the timer has not started
let startTime = 0;

// Show a new sentence, one <span> per letter
function renderSentence() {
    const sentence = quotes[Math.floor(Math.random() * quotes.length)];
    container.innerHTML = ""; // removes the old letters

    for (const char of sentence) {
        const span = document.createElement("span");
        span.classList.add("letter");
        span.textContent = char;
        container.appendChild(span);
    }

    allLetters = document.querySelectorAll(".letter"); // re-select
    allLetters[0].classList.add("current");
    inputField.maxLength = sentence.length; // cannot type past the end
}

// Re-check all letters, so Backspace and empty input work correctly
function updateLetterDetails(input) {
    allLetters.forEach(function (letter, index) {
        letter.classList.remove("correct", "incorrect", "current");

        if (index < input.length) {
            if (input[index] === letter.textContent) {
                letter.classList.add("correct");
            } else {
                letter.classList.add("incorrect");
            }
        }
    });

    // Avoids an error when there is no next letter
    if (input.length < allLetters.length) {
        allLetters[input.length].classList.add("current");
    }
}

function startTimer() {
    startTime = Date.now();

    timer = setInterval(function () {
        timeLeft--;
        timerText.textContent = "Time: " + timeLeft + "s";

        if (timeLeft === 0) {
            endTest();
        }
    }, 1000);
}

function endTest() {
    clearInterval(timer);
    inputField.disabled = true;

    const typed = inputField.value.length;
    const correct = document.querySelectorAll(".correct").length;
    const minutes = Math.max(1, (Date.now() - startTime) / 1000) / 60;

    const wpm = Math.round((correct / 5) / minutes); // 5 characters = 1 word
    const accuracy = typed === 0 ? 0 : Math.round((correct / typed) * 100);

    statsText.textContent = "WPM: " + wpm + " | Accuracy: " + accuracy + "%";
}

// function resetTest() {
//     clearInterval(timer);
//     timer = null;
//     timeLeft = duration;
//     timerText.textContent = "Time: " + duration + "s";

//     inputField.value = "";
//     inputField.disabled = false;
//     statsText.textContent = "";

//     renderSentence();
// }

function restartTest() {
    clearInterval(timer);
    timer = null;
    timeLeft = duration;

    inputField.value = "";
    inputField.disabled = false;
    timerText.textContent = "Time: " + duration + "s";
    statsText.textContent = "";

    updateLetterDetails(""); // removes colours, cursor back to start
}

// Restarts the test with a NEW quote
function resetTest() {
    restartTest();
    renderSentence();
    inputField.focus();
}

inputField.addEventListener("input", function () {
    const input = inputField.value;

    if (timer === null) {
        startTimer(); // first keystroke
    }

    updateLetterDetails(input);

    if (input.length === allLetters.length) {
        endTest(); // sentence completed
    }
});

resetButton.addEventListener("click", resetTest);
document.addEventListener("DOMContentLoaded", resetTest);

inputField.addEventListener("focus", function () {
    container.style.opacity = "1";
});

inputField.addEventListener("blur", function () {
    container.style.opacity = "0.3";
});
