let time = 30;
let timer;
let started = false;
function startTest() {
    if (started == true) {
        return;
    }
    started = true;
    let input = document.getElementById("userInput");
    input.value = "";
    input.disabled = false;
    input.focus();
    timer = setInterval(function() {
        time--;
        document.getElementById("timer").innerText = time;
        calculateResult();
        if (time == 0) {
            clearInterval(timer);
            input.disabled = true;
        }
    }, 1000);
    input.oninput = calculateResult;
}
function calculateResult() {
    let original = document.getElementById("text").innerText.trim();
    let typed = document.getElementById("userInput").value;
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
        if (typed[i] == original[i]) {
            correct++;
        }
    }
    let accuracy = 0;
    if (typed.length > 0) {
        accuracy = (correct / typed.length) * 100;
    }
    let words = typed.trim().split(/\s+/);
    if (typed.trim() == "") {
        words = [];
    }
    let wpm = 0;
    let elapsed = 30 - time;
    if (elapsed > 0) {
        wpm = Math.round(words.length / (elapsed / 60));
    }
    document.getElementById("wpm").innerText = wpm;
    document.getElementById("accuracy").innerText = Math.round(accuracy);
}
function resetTest() {
    clearInterval(timer);
    time = 30;
    started = false;
    document.getElementById("timer").innerText = 30;
    document.getElementById("wpm").innerText = 0;
    document.getElementById("accuracy").innerText = 0;
    document.getElementById("userInput").value = "";
    document.getElementById("userInput").disabled = true;
}
