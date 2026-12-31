
document.addEventListener("DOMContentLoaded", function () {

    // Elements
    const textDisplay = document.getElementById("text-display");
    const inputField = document.getElementById("input-field");
    const timerDisplay = document.getElementById("timer");
    const wpmDisplay = document.getElementById("wpm");
    const accuracyDisplay = document.getElementById("accuracy");
    const resetBtn = document.getElementById("reset-btn");
    const results = document.getElementById("results");

    // Words used in the typing test
    const words = [
        "apple", "school", "computer", "javascript",
        "keyboard", "practice", "learning", "coding",
        "website", "developer", "function", "variable",
        "design", "internet", "program", "language",
        "simple", "project", "student", "success",
        "creative", "browser", "document", "element",
        "button", "window", "screen", "future",
        "challenge", "technology", "beautiful", "example"
    ];

    // Test settings
    let mode = "time";
    let modeValue = 15;
    let timeLeft = 15;

    let timer;
    let startTime;
    let finished = false;
    let tabPressed = false;
    let soundOn = false;

    let allLetters = [];
    let consistencyData = [];

    // Generate random text
    function generateText() {

        let count = mode === "words" ? modeValue : 200;
        let text = [];

        for (let i = 0; i < count; i++) {

            let word = words[Math.floor(Math.random() * words.length)];

            if (document.getElementById("punctuation").checked &&
                i > 0 && i % 7 === 0) {
                word += ",";
            }

            if (document.getElementById("numbers").checked &&
                i > 0 && i % 10 === 0) {
                word = Math.floor(Math.random() * 100).toString();
            }

            if (document.getElementById("punctuation").checked &&
                i === count - 1) {
                word += ".";
            }

            text.push(word);
        }

        return text.join(" ");
    }

    // Display text using span elements
    function renderText() {

        textDisplay.innerHTML = "";

        let text = generateText();

        for (let character of text) {

            let span = document.createElement("span");

            span.classList.add("letter");
            span.textContent = character;

            textDisplay.appendChild(span);
        }

        allLetters = document.querySelectorAll(".letter");

        if (allLetters.length > 0) {
            allLetters[0].classList.add("current");
        }
    }

    // Start the timer
    function startTimer() {

        if (startTime) return;

        startTime = Date.now();

        timer = setInterval(function () {

            let elapsed = Math.floor((Date.now() - startTime) / 1000);

            if (mode === "time") {

                timeLeft = modeValue - elapsed;
                timerDisplay.textContent = Math.max(0, timeLeft);

                if (timeLeft <= 0) {
                    finishTest();
                    return;
                }

            } else {

                timerDisplay.textContent = elapsed;
            }

            updateStats();

            // Save typing speed for consistency
            consistencyData.push(
                getCorrectCharacters() / 5 * 60 / Math.max(elapsed, 1)
            );

        }, 1000);
    }

    // Count correct characters
    function getCorrectCharacters() {

        let count = 0;
        let input = inputField.value;

        for (let i = 0; i < input.length && i < allLetters.length; i++) {

            if (input[i] === allLetters[i].textContent) {
                count++;
            }
        }

        return count;
    }

    // Update letters while typing
    function updateLetterDetails(input) {

        allLetters.forEach(function (letter) {
            letter.classList.remove("correct", "incorrect", "current");
        });

        for (let i = 0; i < input.length; i++) {

            if (i >= allLetters.length) {
                break;
            }

            if (input[i] === allLetters[i].textContent) {
                allLetters[i].classList.add("correct");
            } else {
                allLetters[i].classList.add("incorrect");
            }
        }

        // Move the current letter
        if (input.length < allLetters.length) {
            allLetters[input.length].classList.add("current");
        }

        // Update statistics
        updateStats();

        // Finish if all text is typed
        if (input.length >= allLetters.length) {
            finishTest();
        }
    }

    // Calculate WPM and accuracy
    function updateStats() {

        if (!startTime) return;

        let elapsed = Math.max((Date.now() - startTime) / 60000, 1 / 60);

        let typed = inputField.value.length;
        let correct = getCorrectCharacters();

        let wpm = Math.round(typed / 5 / elapsed);

        let accuracy = typed === 0
            ? 100
            : Math.round((correct / typed) * 100);

        wpmDisplay.textContent = wpm;
        accuracyDisplay.textContent = accuracy + "%";
    }

    // Play keyboard sound
    
function playSound(isIncorrect = false) {

    if (!soundOn) return;

    let audio = new AudioContext();
    let oscillator = audio.createOscillator();
    let volume = audio.createGain();

    oscillator.frequency.value = isIncorrect ? 220 : 500;
    volume.gain.value = 0.03;

    oscillator.connect(volume);
    volume.connect(audio.destination);

    oscillator.start();
    oscillator.stop(audio.currentTime + 0.04);

    oscillator.onended = function () {
        audio.close();
    };
}


    // Finish the test and display results
    function finishTest() {

        if (finished) return;

        finished = true;

        clearInterval(timer);

        inputField.disabled = true;

        let elapsed = startTime
            ? Math.max((Date.now() - startTime) / 60000, 1 / 60)
            : 1 / 60;

        let input = inputField.value;
        let correct = getCorrectCharacters();
        let extra = Math.max(0, input.length - allLetters.length);
        let incorrect = input.length - correct;

        let rawWPM = Math.round(input.length / 5 / elapsed);

        let netWPM = Math.max(
            0,
            Math.round(rawWPM - incorrect / 5 / elapsed)
        );

        let accuracy = input.length === 0
            ? 0
            : Math.round(correct / input.length * 100);

        // Calculate consistency
        let average = consistencyData.length
            ? consistencyData.reduce((a, b) => a + b, 0) / consistencyData.length
            : 0;

        let variance = consistencyData.length
            ? consistencyData.reduce((sum, value) => {
                return sum + Math.pow(value - average, 2);
            }, 0) / consistencyData.length
            : 0;

        let deviation = Math.sqrt(variance);

        let consistency = average === 0
            ? 0
            : Math.max(0, Math.round(100 - (deviation / average * 100)));

        // Show results
        document.getElementById("raw-wpm").textContent = rawWPM;
        document.getElementById("net-wpm").textContent = netWPM;
        document.getElementById("final-accuracy").textContent = accuracy + "%";

        document.getElementById("correct-count").textContent = correct;
        document.getElementById("incorrect-count").textContent = incorrect;
        document.getElementById("extra-count").textContent = extra;

        document.getElementById("consistency").textContent =
            consistency + "%";

        // Save personal best
        let key = "typeMaster_" + mode + "_" + modeValue;

        let best = Number(localStorage.getItem(key)) || 0;

        if (netWPM > best) {
            best = netWPM;
            localStorage.setItem(key, best);
        }

        document.getElementById("personal-best").textContent =
            "Personal Best: " + best + " WPM";

        results.classList.remove("hidden");
    }

    // Reset and start a new test
    function resetTest() {

        clearInterval(timer);

        timer = null;
        startTime = null;
        finished = false;
        tabPressed = false;

        timeLeft = modeValue;

        consistencyData = [];

        inputField.value = "";
        inputField.disabled = false;

        timerDisplay.textContent = mode === "time" ? modeValue : "0";

        wpmDisplay.textContent = "0";
        accuracyDisplay.textContent = "100%";

        results.classList.add("hidden");

        renderText();

        inputField.focus();
    }

    // Typing event
    
inputField.addEventListener("input", function () {

    if (finished) return;

    if (inputField.value.length > 0 && !startTime) {
        startTimer();
    }

    updateLetterDetails(inputField.value);

    let index = inputField.value.length - 1;

    let isIncorrect = index >= allLetters.length ||
        inputField.value[index] !== allLetters[index].textContent;

    playSound(isIncorrect);
});


    // Keyboard shortcuts
    inputField.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            resetTest();
        }

        if (event.key === "Tab") {
            event.preventDefault();
            tabPressed = true;
        }

        else if (event.key === "Enter" && tabPressed) {
            event.preventDefault();
            resetTest();
        }

        else if (event.key !== "Enter") {
            tabPressed = false;
        }
    });

    // Reset buttons
    resetBtn.addEventListener("click", resetTest);

    document.getElementById("result-reset").addEventListener(
        "click", resetTest
    );

    // Switch time and words modes
    document.querySelectorAll(".mode-btn").forEach(function (button) {

        button.addEventListener("click", function () {

            mode = button.dataset.mode;
            modeValue = Number(button.dataset.value);

            document.querySelectorAll(".mode-btn").forEach(function (btn) {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            resetTest();
        });
    });

    // Reset when modifiers change
    document.getElementById("punctuation").addEventListener(
        "change", resetTest
    );

    document.getElementById("numbers").addEventListener(
        "change", resetTest
    );

    // Theme switcher
    document.getElementById("theme").addEventListener(
        "change", function () {

            document.body.className = "";

            if (this.value !== "dark") {
                document.body.classList.add(this.value);
            }
        }
    );

    // Sound toggle
    document.getElementById("sound-btn").addEventListener(
        "click", function () {

            soundOn = !soundOn;

            this.textContent = soundOn ? "Sound: ON" : "Sound: OFF";
        }
    );

    // Load initial test
    resetTest();

});
