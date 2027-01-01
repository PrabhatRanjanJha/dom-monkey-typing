



let sentences = [

    "Welcome to Type Master. Typing is an important skill that helps us communicate faster and work more efficiently. Practice every day to improve your speed and accuracy.",

    "JavaScript is a powerful programming language used to create interactive websites. It allows developers to add dynamic features and make websites more engaging.",

    "Learning web development requires patience, consistency and practice. Start with the basics of HTML, CSS and JavaScript and gradually build interesting projects.",

    "Programming is not just about writing code. It is about solving problems, thinking logically and finding better ways to complete a task.",

    "Consistency is the key to becoming a good programmer. Spend some time every day learning new concepts, practising problems and building projects."

];





let textContainer = document.querySelector("#text-container");

let inputField = document.querySelector("#input-field");

let timerElement = document.querySelector("#timer");

let typingArea = document.querySelector("#typing-area");

let resetButton = document.querySelector("#reset-button");

let resultElement = document.querySelector("#result");

let wpmElement = document.querySelector("#wpm");

let accuracyElement = document.querySelector("#accuracy");

let correctElement = document.querySelector("#correct");

let incorrectElement = document.querySelector("#incorrect");




let allLetters = [];

let currentSentence = "";

let previousSentence = "";

let timeLeft = 30;

let timerInterval = null;

let timerStarted = false;

let startTime = 0;




function getRandomSentence() {

    let randomIndex = Math.floor(Math.random() * sentences.length);

    let sentence = sentences[randomIndex];

    while (sentence === previousSentence) {

        randomIndex = Math.floor(Math.random() * sentences.length);

        sentence = sentences[randomIndex];

    }

    previousSentence = sentence;

    return sentence;

}




function displaySentence() {

    currentSentence = getRandomSentence();

    textContainer.innerHTML = "";

    for (let i = 0; i < currentSentence.length; i++) {

        let span = document.createElement("span");

        span.classList.add("letter");

        span.innerText = currentSentence[i];

        textContainer.appendChild(span);

    }

    

    allLetters = document.querySelectorAll(".letter");

    

    if (allLetters.length > 0) {

        allLetters[0].classList.add("current");

    }

    

    inputField.maxLength = currentSentence.length;

}




function updateLetterDetails(input) {

    

    for (let i = 0; i < allLetters.length; i++) {

        allLetters[i].classList.remove("correct");

        allLetters[i].classList.remove("incorrect");

        allLetters[i].classList.remove("current");

    }


    
    for (let i = 0; i < input.length; i++) {

        if (i >= allLetters.length) {
            break;
        }

        if (input[i] === currentSentence[i]) {

            allLetters[i].classList.add("correct");

        } else {

            allLetters[i].classList.add("incorrect");

        }

    }


    
    let currentIndex = input.length;

    if (currentIndex < allLetters.length) {

        allLetters[currentIndex].classList.add("current");

    }


    
    if (input.length === currentSentence.length) {

        endTest();

    }

}




function startTimer() {

    if (timerStarted) {
        return;
    }

    timerStarted = true;

    startTime = Date.now();

    timerInterval = setInterval(function () {

        timeLeft--;

        timerElement.innerText = timeLeft;

        if (timeLeft <= 0) {

            endTest();

        }

    }, 1000);

}




function calculateResults() {

    let input = inputField.value;

    let correctCharacters = 0;

    let incorrectCharacters = 0;


    

    for (let i = 0; i < input.length; i++) {

        if (input[i] === currentSentence[i]) {

            correctCharacters++;

        } else {

            incorrectCharacters++;

        }

    }


    

    let accuracy = 0;

    if (input.length > 0) {

        accuracy = (correctCharacters / input.length) * 100;

    }


    

    let timeTaken = (Date.now() - startTime) / 60000;

    if (timeTaken <= 0) {

        timeTaken = 1 / 60;

    }


    

    let wpm = (correctCharacters / 5) / timeTaken;


    

    wpmElement.innerText = Math.round(wpm);

    accuracyElement.innerText = accuracy.toFixed(1) + "%";

    correctElement.innerText = correctCharacters;

    incorrectElement.innerText = incorrectCharacters;

}




function endTest() {

    if (!timerStarted) {
        return;
    }

    clearInterval(timerInterval);

    timerStarted = false;

    inputField.disabled = true;

    

    calculateResults();

    

    typingArea.hidden = true;

    

    resultElement.hidden = false;

}




function resetTest() {



    clearInterval(timerInterval);

    timerInterval = null;




    timeLeft = 30;

    timerStarted = false;

    startTime = 0;


    

    inputField.value = "";

    inputField.disabled = false;


    

    timerElement.innerText = timeLeft;


    

    resultElement.hidden = true;

    typingArea.hidden = false;


    

    displaySentence();


    

    inputField.focus();

}




inputField.addEventListener("input", function () {

    let input = inputField.value;


    

    if (input.length > 0 && !timerStarted) {

        startTimer();

    }


   

    updateLetterDetails(input);

});




typingArea.addEventListener("click", function () {

    inputField.focus();

});

resetButton.addEventListener("click", function () {

    resetTest();

});




document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        resetTest();

    }

});




document.addEventListener("DOMContentLoaded", function () {

    displaySentence();

});
