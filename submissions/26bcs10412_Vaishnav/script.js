(() => {
  "use strict";

  const WORD_BANK = [
    "time", "year", "people", "way", "day", "man", "thing", "woman", "life", "child",
    "world", "school", "state", "family", "student", "group", "country", "problem",
    "hand", "part", "place", "case", "week", "company", "system", "program", "question",
    "work", "number", "night", "point", "home", "water", "room", "mother", "area",
    "money", "story", "fact", "month", "lot", "right", "study", "book", "eye", "job",
    "word", "business", "issue", "side", "kind", "head", "house", "service", "friend",
    "father", "power", "hour", "game", "line", "end", "member", "law", "car", "city",
    "community", "name", "president", "team", "minute", "idea", "kid", "body", "back",
    "parent", "face", "others", "level", "office", "door", "health", "person", "art",
    "war", "history", "party", "result", "change", "morning", "reason", "research",
    "girl", "guy", "moment", "air", "teacher", "force", "education", "code", "build",
    "fast", "focus", "light", "dark", "clean", "smart", "speed", "accuracy", "keyboard"
  ];

  const PUNCTUATION_MARKS = [".", ",", "!", "?", ";", ":"];
  const PB_STORAGE_KEY = "typemaster_personal_bests_v1";
  const THEME_STORAGE_KEY = "typemaster_theme_v1";

  const state = {
    mode: "time", // "time" | "words"
    duration: 30, // 15 | 30 | 60 | 120
    wordCount: 25, // 10 | 25 | 50 | 100
    punctuation: false,
    numbers: false,
    soundEnabled: true,

    targetText: "",
    allLetters: [],
    timerId: null,
    started: false,
    finished: false,
    startTimeMs: 0,
    timeLeft: 30,
    tabPressedAt: 0,

    totalKeystrokes: 0,
    correctKeystrokes: 0,
    extraKeystrokes: 0,
    wpmSamples: []
  };

  // Cached DOM references
  const dom = {
    wordsContainer: document.getElementById("words-container"),
    inputField: document.getElementById("input-field"),
    typingWrapper: document.getElementById("typing-wrapper"),
    blurOverlay: document.getElementById("blur-overlay"),
    liveCounter: document.getElementById("live-counter"),
    liveWpm: document.getElementById("live-wpm"),
    submodeOptions: document.getElementById("submode-options"),
    resetBtn: document.getElementById("reset-btn"),
    resultsRestartBtn: document.getElementById("results-restart-btn"),
    testSection: document.getElementById("test-section"),
    resultsSection: document.getElementById("results-section"),
    themeSelect: document.getElementById("theme-select"),
    soundToggleBtn: document.getElementById("sound-toggle-btn"),
    pbBadge: document.getElementById("pb-badge"),

    resNetWpm: document.getElementById("res-net-wpm"),
    resRawWpm: document.getElementById("res-raw-wpm"),
    resAccuracy: document.getElementById("res-accuracy"),
    resConsistency: document.getElementById("res-consistency"),
    resChars: document.getElementById("res-chars"),
    newPbBanner: document.getElementById("new-pb-banner")
  };

  /* ========================================================================
     Subtle Web Audio Sound Feedback (Optional Bonus)
     ======================================================================== */

  let audioCtx = null;

  function playKeySound(isError = false) {
    if (!state.soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = isError ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(isError ? 170 : 520, audioCtx.currentTime);
      gain.gain.setValueAtTime(isError ? 0.06 : 0.035, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.045);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.045);
    } catch {
      // Ignore audio errors if blocked by browser policy
    }
  }

  /* ========================================================================
     Personal Best & Theme Persistence (LocalStorage)
     ======================================================================== */

  function getModeKey() {
    const val = state.mode === "time" ? state.duration : state.wordCount;
    return `${state.mode}-${val}`;
  }

  function loadPersonalBests() {
    try {
      const raw = localStorage.getItem(PB_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function updatePbDisplay() {
    const pbs = loadPersonalBests();
    const best = pbs[getModeKey()];
    dom.pbBadge.textContent = best ? `PB (${getModeKey()}): ${best} WPM` : `PB (${getModeKey()}): --`;
  }

  function savePersonalBestIfHigher(netWpm) {
    const pbs = loadPersonalBests();
    const key = getModeKey();
    const prev = Number(pbs[key]) || 0;
    if (netWpm > prev) {
      pbs[key] = netWpm;
      try {
        localStorage.setItem(PB_STORAGE_KEY, JSON.stringify(pbs));
      } catch {
        // Ignore quota errors
      }
      updatePbDisplay();
      return true;
    }
    return false;
  }

  /* ========================================================================
     Dynamic Word Generation & Rendering (Task 2)
     ======================================================================== */

  function generateText() {
    const count = state.mode === "words" ? state.wordCount : 45;
    const words = [];

    for (let i = 0; i < count; i++) {
      let word = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];

      if (state.numbers && Math.random() < 0.18) {
        word = String(Math.floor(Math.random() * 999));
      } else if (state.punctuation) {
        if (i === 0 || (i > 0 && /[.!?]$/.test(words[i - 1]))) {
          word = word.charAt(0).toUpperCase() + word.slice(1);
        }
        if (Math.random() < 0.22) {
          word += PUNCTUATION_MARKS[Math.floor(Math.random() * PUNCTUATION_MARKS.length)];
        }
      }
      words.push(word);
    }

    return words.join(" ");
  }

  function renderLetters(text) {
    state.targetText = text;
    dom.wordsContainer.innerHTML = "";
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < text.length; i++) {
      const span = document.createElement("span");
      span.className = "letter";
      span.textContent = text[i];
      if (i === 0) span.classList.add("current");
      fragment.appendChild(span);
    }

    dom.wordsContainer.appendChild(fragment);
    state.allLetters = Array.from(dom.wordsContainer.querySelectorAll(".letter"));
  }

  /* ========================================================================
     Core Typing Logic & Edge Case Fixes (Task 1)
     ======================================================================== */

  function updateLetterDetails(inputValue) {
    const letters = state.allLetters;
    const total = letters.length;
    if (total === 0) return;

    const typedLen = inputValue.length;
    const compareLen = Math.min(typedLen, total);

    // Re-evaluate every letter cleanly so Backspace, paste, and clear work with zero stale classes
    for (let i = 0; i < total; i++) {
      const el = letters[i];
      el.classList.remove("correct", "incorrect", "current");

      if (i < compareLen) {
        if (inputValue[i] === state.targetText[i]) {
          el.classList.add("correct");
        } else {
          el.classList.add("incorrect");
        }
      }
    }

    // Safely place .current without out-of-bounds TypeError or -1 index
    if (typedLen < total) {
      letters[typedLen].classList.add("current");
    }

    // Track extra characters if typed beyond target length
    state.extraKeystrokes = Math.max(0, typedLen - total);

    // Update live word progress counter in Words mode
    if (state.mode === "words") {
      const completedWords = inputValue.trim() ? inputValue.trim().split(/\s+/).length : 0;
      dom.liveCounter.textContent = `${Math.min(completedWords, state.wordCount)} / ${state.wordCount}`;
    }

    // End test immediately if all characters in targetText are typed
    if (typedLen >= total) {
      finishTest();
    }
  }

  /* ========================================================================
     Timer, WPM & Results Calculation (Task 3 + Bonus)
     ======================================================================== */

  function startTimer() {
    if (state.started) return;
    state.started = true;
    state.startTimeMs = Date.now();

    state.timerId = setInterval(() => {
      const elapsedSec = Math.max(1, (Date.now() - state.startTimeMs) / 1000);
      const currentWpm = computeCurrentNetWpm(elapsedSec);
      state.wpmSamples.push(currentWpm);
      dom.liveWpm.textContent = `${currentWpm} WPM`;

      if (state.mode === "time") {
        state.timeLeft = Math.max(0, state.duration - Math.floor(elapsedSec));
        dom.liveCounter.textContent = String(state.timeLeft);
        if (state.timeLeft <= 0) {
          finishTest();
        }
      }
    }, 1000);
  }

  function computeCurrentNetWpm(elapsedSec) {
    const minutes = Math.max(elapsedSec / 60, 1 / 60);
    const correctChars = state.allLetters.filter((el) => el.classList.contains("correct")).length;
    return Math.max(0, Math.round(correctChars / 5 / minutes));
  }

  function computeConsistency(samples) {
    if (samples.length < 2) return 100;
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    if (mean === 0) return 0;
    const variance =
      samples.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / samples.length;
    const cv = (Math.sqrt(variance) / mean) * 100;
    return Math.max(0, Math.min(100, Math.round(100 - cv)));
  }

  function finishTest() {
    if (state.finished) return;
    state.finished = true;
    clearInterval(state.timerId);
    state.timerId = null;

    const elapsedSec = state.started
      ? Math.max(1, (Date.now() - state.startTimeMs) / 1000)
      : 1;
    const minutes = elapsedSec / 60;

    const correctChars = state.allLetters.filter((el) => el.classList.contains("correct")).length;
    const incorrectChars = state.allLetters.filter((el) => el.classList.contains("incorrect")).length;
    const extraChars = state.extraKeystrokes;
    const totalTyped = Math.max(1, state.totalKeystrokes);

    const netWpm = Math.max(0, Math.round(correctChars / 5 / minutes));
    const rawWpm = Math.max(0, Math.round((correctChars + incorrectChars + extraChars) / 5 / minutes));
    const accuracy = Math.max(0, Math.min(100, Math.round((state.correctKeystrokes / totalTyped) * 100)));
    const consistency = computeConsistency(state.wpmSamples);

    const isNewPb = savePersonalBestIfHigher(netWpm);

    dom.resNetWpm.textContent = String(netWpm);
    dom.resRawWpm.textContent = String(rawWpm);
    dom.resAccuracy.textContent = `${accuracy}%`;
    dom.resConsistency.textContent = `${consistency}%`;
    dom.resChars.textContent = `${correctChars} / ${incorrectChars} / ${extraChars}`;
    dom.newPbBanner.classList.toggle("hidden", !isNewPb);

    dom.testSection.classList.add("hidden");
    dom.resultsSection.classList.remove("hidden");
  }

  function resetTest() {
    clearInterval(state.timerId);
    state.timerId = null;
    state.started = false;
    state.finished = false;
    state.totalKeystrokes = 0;
    state.correctKeystrokes = 0;
    state.extraKeystrokes = 0;
    state.wpmSamples = [];
    state.timeLeft = state.duration;

    dom.inputField.value = "";
    dom.liveWpm.textContent = "0 WPM";
    dom.liveCounter.textContent =
      state.mode === "time" ? String(state.duration) : `0 / ${state.wordCount}`;

    dom.resultsSection.classList.add("hidden");
    dom.testSection.classList.remove("hidden");

    renderLetters(generateText());
    updatePbDisplay();
    dom.inputField.focus();
  }

  /* ========================================================================
     Mode Controls & Event Binding
     ======================================================================== */

  function renderSubmodeButtons() {
    const options = state.mode === "time" ? [15, 30, 60, 120] : [10, 25, 50, 100];
    const currentVal = state.mode === "time" ? state.duration : state.wordCount;

    dom.submodeOptions.innerHTML = options
      .map(
        (val) => `
        <button
          type="button"
          class="mode-btn px-2 py-1 rounded ${val === currentVal ? "active" : ""}"
          data-submode="${val}"
        >
          ${val}${state.mode === "time" ? "s" : ""}
        </button>`
      )
      .join("");
  }

  function bindEvents() {
    // Typing input event
    dom.inputField.addEventListener("input", (e) => {
      if (state.finished) return;
      const val = e.target.value;

      if (!state.started && val.length > 0) {
        startTimer();
      }

      // Track keystroke accuracy on forward typing
      if (e.inputType && !e.inputType.startsWith("delete")) {
        const idx = val.length - 1;
        state.totalKeystrokes++;
        const isCorrect = idx < state.targetText.length && val[idx] === state.targetText[idx];
        if (isCorrect) state.correctKeystrokes++;
        playKeySound(!isCorrect);
      }

      updateLetterDetails(val);
    });

    // Focus / Blur visual feedback
    dom.inputField.addEventListener("focus", () => {
      dom.wordsContainer.classList.remove("typing-blurred");
      dom.blurOverlay.classList.add("hidden");
    });

    dom.inputField.addEventListener("blur", () => {
      if (!state.finished) {
        dom.wordsContainer.classList.add("typing-blurred");
        dom.blurOverlay.classList.remove("hidden");
      }
    });

    dom.typingWrapper.addEventListener("click", () => {
      dom.inputField.focus();
    });

    // Keyboard shortcuts: Esc or Tab + Enter to restart
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        resetTest();
        return;
      }
      if (e.key === "Tab") {
        state.tabPressedAt = Date.now();
        return;
      }
      if (e.key === "Enter" && Date.now() - state.tabPressedAt < 1200) {
        e.preventDefault();
        resetTest();
      }
    });

    // Reset buttons
    dom.resetBtn.addEventListener("click", resetTest);
    dom.resultsRestartBtn.addEventListener("click", resetTest);

    // Mode, submode, and modifier clicks via delegation
    document.addEventListener("click", (e) => {
      const modeBtn = e.target.closest("[data-mode]");
      if (modeBtn) {
        state.mode = modeBtn.dataset.mode;
        document.querySelectorAll("[data-mode]").forEach((b) =>
          b.classList.toggle("active", b.dataset.mode === state.mode)
        );
        renderSubmodeButtons();
        resetTest();
        return;
      }

      const subBtn = e.target.closest("[data-submode]");
      if (subBtn) {
        const val = Number(subBtn.dataset.submode);
        if (state.mode === "time") state.duration = val;
        else state.wordCount = val;
        renderSubmodeButtons();
        resetTest();
        return;
      }

      const modBtn = e.target.closest("[data-modifier]");
      if (modBtn) {
        const mod = modBtn.dataset.modifier;
        state[mod] = !state[mod];
        modBtn.classList.toggle("active", state[mod]);
        resetTest();
      }
    });

    // Theme & Sound controls
    dom.themeSelect.addEventListener("change", (e) => {
      const theme = e.target.value;
      document.documentElement.setAttribute("data-theme", theme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {
        // Ignore storage error
      }
      dom.inputField.focus();
    });

    dom.soundToggleBtn.addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      dom.soundToggleBtn.textContent = state.soundEnabled ? "🔊 Sound: On" : "🔇 Sound: Off";
      dom.inputField.focus();
    });
  }

  // Initialize on DOMContentLoaded
  document.addEventListener("DOMContentLoaded", () => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme) {
        document.documentElement.setAttribute("data-theme", savedTheme);
        dom.themeSelect.value = savedTheme;
      }
    } catch {
      // Ignore storage error
    }

    renderSubmodeButtons();
    bindEvents();
    resetTest();
  });
})();