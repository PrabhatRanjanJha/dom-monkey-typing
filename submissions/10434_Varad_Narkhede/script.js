
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");

const typingArea = document.getElementById("typingArea");
const sampleText = document.getElementById("sampleText");

const wpm = document.getElementById("wpm");
const accuracy = document.getElementById("accuracy");
const time = document.getElementById("time");

let timer = 30;
let interval;
let started = false;

startBtn.addEventListener("click", function () {

    if (started) return;

    started = true;
    typingArea.disabled = false;
    typingArea.focus();

    interval = setInterval(function () {

        timer--;

        time.innerText = timer;

        if (timer === 0) {
            clearInterval(interval);
            typingArea.disabled = true;
            started = false;
        }

    }, 1000);

});

typingArea.addEventListener("input", function () {

    const originalText = sampleText.innerText;
    const typedText = typingArea.value;

    let correct = 0;

    for (let i = 0; i < typedText.length; i++) {

        if (typedText[i] === originalText[i]) {
            correct++;
        }

    }

    // Calculate accuracy

    let accuracyValue = 0;

    if (typedText.length > 0) {
        accuracyValue = (correct / typedText.length) * 100;
    }

    accuracy.innerText = Math.round(accuracyValue) + "%";

    // Calculate WPM

    let elapsedTime = 30 - timer;

    if (elapsedTime > 0) {

        let minutes = elapsedTime / 60;

        let words = correct / 5;

        let speed = Math.round(words / minutes);

        wpm.innerText = speed;

    }

});

resetBtn.addEventListener("click", function () {

    clearInterval(interval);

    timer = 30;
    started = false;

    time.innerText = 30;
    wpm.innerText = 0;
    accuracy.innerText = "100%";

    typingArea.value = "";
    typingArea.disabled = true;

});
