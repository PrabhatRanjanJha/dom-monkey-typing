let time = 30;
let timer;
let started = false;

function startTest() {
    if (started) return;
    started = true;

    let input = document.getElementById("userInput");
    input.disabled = false;
    input.focus();

    timer = setInterval(function() {
        time--;
        document.getElementById("timer").innerText = time + "s";
        calculateResult();
        if (time == 0) stopTest();
    }, 1000);

    input.oninput = calculateResult;
}

function stopTest() {
    clearInterval(timer);
    started = false;
    document.getElementById("userInput").disabled = true;
}

function calculateResult() {
    let original = document.getElementById("text").innerText;
    let typed = document.getElementById("userInput").value;

    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
        if (typed[i] == original[i]) correct++;
    }

    let accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 0;
    let words = typed.trim() == "" ? 0 : typed.trim().split(" ").length;
    let wpm = time < 30 ? Math.round(words / ((30 - time) / 60)) : 0;

    document.getElementById("wpm").innerText = wpm;
    document.getElementById("accuracy").innerText = accuracy + "%";
}

function resetTest() {
    stopTest();
    time = 30;
    document.getElementById("timer").innerText = "30s";
    document.getElementById("wpm").innerText = "0";
    document.getElementById("accuracy").innerText = "0%";
    document.getElementById("userInput").value = "";
}
