/* =========================================================
   TypeFlow — Vanilla JS Typing Speed Test Application
   ========================================================= */

(() => {
    "use strict";

    /* -----------------------------------------------------
       1. Constants & Content Banks
    ----------------------------------------------------- */

    const STORAGE_KEYS = {
        settings: "typeflow_settings_v1",
        history: "typeflow_history_v1",
        config: "typeflow_config_v1"
    };

    const TIME_OPTIONS = [15, 30, 60, 120];
    const WORD_OPTIONS = [10, 25, 50, 100];

    const DEFAULT_SETTINGS = {
        username: "Guest",
        theme: "amber",
        lastDarkTheme: "amber",
        fontSize: "24px",
        fontFamily: "'JetBrains Mono', monospace",
        sound: false,
        smoothCaret: true,
        showLiveStats: true,
        restartShortcut: "tab-enter"
    };

    const DEFAULT_CONFIG = {
        mode: "time",
        timeAmount: 30,
        wordAmount: 25,
        difficulty: "easy",
        textMode: "words"
    };

    const WORD_BANKS = {
        easy: [
            "the", "be", "to", "of", "and", "a", "in", "that", "have", "it",
            "for", "not", "on", "with", "as", "you", "do", "at", "this", "but",
            "by", "from", "they", "we", "say", "or", "an", "will", "my", "one",
            "all", "would", "there", "their", "what", "so", "up", "out", "if",
            "about", "who", "get", "which", "go", "me", "when", "make", "can",
            "like", "time", "no", "just", "know", "take", "into", "year", "your",
            "good", "some", "could", "them", "see", "other", "than", "then", "now",
            "look", "only", "come", "its", "over", "think", "also", "back", "after",
            "use", "two", "how", "our", "work", "first", "well", "way", "even",
            "new", "want", "day", "most", "find", "here", "give", "long", "keep",
            "hand", "high", "part", "turn", "show", "play", "move", "live", "read",
            "line", "plan", "fast", "slow", "calm", "note", "home", "page", "view",
            "code", "text", "word", "type", "focus", "clear", "clean", "light",
            "dark", "track", "score", "build", "learn", "write", "start", "press"
        ],
        medium: [
            "accuracy", "algorithm", "balanced", "between", "browser", "chapter",
            "clarity", "command", "compact", "compile", "concept", "context",
            "control", "counter", "creative", "current", "default", "deliver",
            "design", "develop", "digital", "display", "dynamic", "element",
            "enhance", "example", "execute", "feature", "feedback", "filter",
            "flexibility", "forward", "function", "history", "improve", "include",
            "instant", "interface", "journey", "keyboard", "language", "layout",
            "library", "logical", "measure", "message", "minimal", "modern",
            "module", "monitor", "natural", "network", "newline", "options",
            "outline", "pattern", "percent", "perform", "picture", "pointer",
            "practice", "precise", "prepare", "process", "product", "profile",
            "program", "project", "quality", "quickest", "reading", "records",
            "release", "replace", "request", "resolve", "restart", "results",
            "routine", "runtime", "scaling", "section", "session", "setting",
            "shortcut", "signals", "silence", "software", "spacing", "steady",
            "storage", "streams", "structure", "subject", "support", "surface",
            "symbols", "systems", "texture", "thought", "timeline", "traffic",
            "updated", "utility", "version", "visible", "welcome", "window"
        ],
        hard: [
            "abstraction", "accessibility", "acknowledgement", "asynchronous",
            "authentication", "benchmarking", "breakpoints", "calibration",
            "characteristic", "chronological", "circumference", "collaboration",
            "compatibility", "comprehensive", "concatenation", "concurrency",
            "configuration", "conscientious", "consistency", "consolidation",
            "contextualize", "cryptography", "customization", "decentralized",
            "deterministic", "differentiate", "encapsulation", "extraordinary",
            "functionality", "hierarchical", "idempotent", "implementation",
            "infrastructure", "instrumentation", "interoperability", "jurisdiction",
            "juxtaposition", "maintainability", "manifestation", "methodology",
            "microarchitecture", "multithreaded", "normalization", "observability",
            "optimization", "orchestration", "parallelism", "performance",
            "persistence", "polymorphism", "predictability", "prioritization",
            "probabilistic", "questionnaire", "reconciliation", "refactoring",
            "reliability", "representation", "responsiveness", "retrospective",
            "scalability", "serialization", "simultaneous", "sophisticated",
            "specification", "standardization", "synchronization", "telecommunication",
            "transactional", "transparency", "typographical", "unpredictable",
            "verification", "visualization"
        ]
    };

    const SENTENCE_BANKS = {
        easy: [
            "Good typing starts with calm hands and steady focus.",
            "Small daily practice builds lasting speed over time.",
            "Keep your eyes on the next word instead of the keys.",
            "Clean code is easy to read and simple to change.",
            "Slow down for a moment and let accuracy lead the way.",
            "Every finished session teaches your fingers a new rhythm.",
            "Quiet tools help you stay deep in your best work."
        ],
        medium: [
            "Consistent accuracy compounds far faster than rushing through every line.",
            "Thoughtful interfaces remove clutter so the task itself takes center stage.",
            "When you measure performance honestly, every improvement becomes clearly visible.",
            "Developers rely on fast keyboard habits to turn abstract ideas into software.",
            "Balanced pacing across a full minute produces stronger results than short bursts.",
            "Readable typography and gentle contrast reduce eye strain during long sessions."
        ],
        hard: [
            "Architectural clarity emerges when unnecessary complexity is systematically eliminated from the workflow.",
            "Asynchronous execution requires disciplined state synchronization to guarantee deterministic behavior.",
            "High-precision keystroke telemetry reveals subtle hesitation patterns around punctuation and capitalization.",
            "Maintainability depends on modular decomposition, explicit contracts, and thoughtful documentation.",
            "Optimizing responsiveness across heterogeneous viewports demands fluid typography and resilient layouts."
        ]
    };

    // Sample leaderboard data — structured so a backend API can replace it directly.
    const SAMPLE_LEADERBOARD = [
        { username: "kairo_dev", wpm: 142, accuracy: 98.6, duration: "15s", source: "sample" },
        { username: "mira.types", wpm: 134, accuracy: 97.9, duration: "30s", source: "sample" },
        { username: "syntaxflow", wpm: 128, accuracy: 99.1, duration: "60s", source: "sample" },
        { username: "devon_k", wpm: 121, accuracy: 96.4, duration: "15s", source: "sample" },
        { username: "nora.keys", wpm: 118, accuracy: 98.2, duration: "30s", source: "sample" },
        { username: "arjun_m", wpm: 112, accuracy: 97.5, duration: "60s", source: "sample" },
        { username: "elena_r", wpm: 109, accuracy: 98.8, duration: "120s", source: "sample" },
        { username: "tobias_w", wpm: 104, accuracy: 95.7, duration: "30s", source: "sample" },
        { username: "linnea_c", wpm: 98, accuracy: 97.1, duration: "120s", source: "sample" },
        { username: "sam_build", wpm: 94, accuracy: 96.9, duration: "60s", source: "sample" },
        { username: "hana.mono", wpm: 89, accuracy: 98.4, duration: "15s", source: "sample" },
        { username: "david_p", wpm: 84, accuracy: 95.2, duration: "120s", source: "sample" }
    ];

    /* -----------------------------------------------------
       2. Application State
    ----------------------------------------------------- */

    let settings = loadJSON(STORAGE_KEYS.settings, DEFAULT_SETTINGS, true);
    let config = loadJSON(STORAGE_KEYS.config, DEFAULT_CONFIG, true);
    let history = loadJSON(STORAGE_KEYS.history, [], false);

    let activeView = "test";
    let activeLbFilter = "all";

    let targetText = "";
    let charSpans = [];
    let typedValue = "";

    let testStarted = false;
    let testFinished = false;
    let startTimestamp = null;
    let elapsedSeconds = 0;
    let remainingSeconds = config.timeAmount;
    let timerId = null;

    // Honest keystroke tracking (prevents inflating accuracy via backspace)
    let totalKeystrokes = 0;
    let correctKeystrokes = 0;
    let prevInputLength = 0;
    let timeline = []; // [{ sec, wpm, raw, errors }]
    let errorsThisSecond = 0;

    let tabPressedAt = 0;
    let caretIdleTimer = null;
    let toastTimer = null;
    let audioCtx = null;

    /* -----------------------------------------------------
       3. DOM References
    ----------------------------------------------------- */

    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => Array.from(document.querySelectorAll(sel));

    const el = {
        html: document.documentElement,
        navLinksWrap: $(".nav-links"),
        mobileMenuBtn: $("#mobileMenuBtn"),
        themeToggleBtn: $("#themeToggleBtn"),

        // Config
        configBar: $("#configBar"),
        amountOptions: $("#amountOptions"),
        difficultyOptions: $("#difficultyOptions"),
        textModeOptions: $("#textModeOptions"),

        // Typing stage
        typingStage: $("#typingStage"),
        liveStats: $("#liveStats"),
        liveProgress: $("#liveProgress"),
        liveProgressLabel: $("#liveProgressLabel"),
        liveWpm: $("#liveWpm"),
        liveAccuracy: $("#liveAccuracy"),
        liveCorrect: $("#liveCorrect"),
        liveIncorrect: $("#liveIncorrect"),
        liveTotal: $("#liveTotal"),

        typingViewport: $("#typingViewport"),
        typingInput: $("#typingInput"),
        wordsScroller: $("#wordsScroller"),
        textStream: $("#textStream"),
        smoothCaret: $("#smoothCaret"),
        focusOverlay: $("#focusOverlay"),

        restartBtn: $("#restartBtn"),
        newPromptBtn: $("#newPromptBtn"),
        restartShortcutHintWrap: $(".shortcut-hints span"),

        // Results
        resultsPanel: $("#resultsPanel"),
        resWpm: $("#resWpm"),
        resAccuracy: $("#resAccuracy"),
        resCorrect: $("#resCorrect"),
        resIncorrect: $("#resIncorrect"),
        resWords: $("#resWords"),
        resDuration: $("#resDuration"),
        resConsistency: $("#resConsistency"),
        resConfig: $("#resConfig"),
        resultsChart: $("#resultsChart"),
        resTryAgainBtn: $("#resTryAgainBtn"),
        resNewTestBtn: $("#resNewTestBtn"),
        resCopyBtn: $("#resCopyBtn"),
        resStatsBtn: $("#resStatsBtn"),

        // Home
        homeBestWpm: $("#homeBestWpm"),
        homeTotalTests: $("#homeTotalTests"),
        homeAvgAccuracy: $("#homeAvgAccuracy"),

        // Leaderboard
        lbFilters: $("#lbFilters"),
        leaderboardBody: $("#leaderboardBody"),

        // Statistics
        clearHistoryBtn: $("#clearHistoryBtn"),
        statTotalTests: $("#statTotalTests"),
        statBestWpm: $("#statBestWpm"),
        statAvgWpm: $("#statAvgWpm"),
        statAvgAccuracy: $("#statAvgAccuracy"),
        statTotalTime: $("#statTotalTime"),
        progressChart: $("#progressChart"),
        progressChartCaption: $("#progressChartCaption"),
        historyCount: $("#historyCount"),
        historyBody: $("#historyBody"),

        // Settings
        resetSettingsBtn: $("#resetSettingsBtn"),
        settingUsername: $("#settingUsername"),
        settingTheme: $("#settingTheme"),
        settingFontSize: $("#settingFontSize"),
        settingFontFamily: $("#settingFontFamily"),
        settingSound: $("#settingSound"),
        settingSmoothCaret: $("#settingSmoothCaret"),
        settingLiveStats: $("#settingLiveStats"),
        settingRestartShortcut: $("#settingRestartShortcut"),

        toast: $("#toast")
    };

    /* -----------------------------------------------------
       4. Storage Helpers & Utilities
    ----------------------------------------------------- */

    function loadJSON(key, fallback, mergeDefaults) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return mergeDefaults ? { ...fallback } : fallback;
            const parsed = JSON.parse(raw);
            return mergeDefaults ? { ...fallback, ...parsed } : (Array.isArray(parsed) ? parsed : fallback);
        } catch {
            return mergeDefaults ? { ...fallback } : fallback;
        }
    }

    function saveJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Storage quota or privacy mode fallback
        }
    }

    function pick(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function clamp(num, min, max) {
        return Math.min(max, Math.max(min, num));
    }

    function showToast(message) {
        el.toast.textContent = message;
        el.toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.toast.classList.remove("show"), 2200);
    }

    function formatDuration(totalSec) {
        const sec = Math.max(0, Math.round(totalSec));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        if (h > 0) return `${h}h ${m}m`;
        if (m > 0) return `${m}m ${s}s`;
        return `${s}s`;
    }

    function formatDate(iso) {
        try {
            const d = new Date(iso);
            return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) +
                " · " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
        } catch {
            return "—";
        }
    }

    function getThemeColor(varName) {
        return getComputedStyle(el.html).getPropertyValue(varName).trim();
    }

    /* -----------------------------------------------------
       5. Subtle Sound Engine (Web Audio API)
    ----------------------------------------------------- */

    function playKeySound(isError) {
        if (!settings.sound) return;
        try {
            if (!audioCtx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                audioCtx = new AudioCtx();
            }
            if (audioCtx.state === "suspended") audioCtx.resume();

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = isError ? "triangle" : "sine";
            osc.frequency.setValueAtTime(isError ? 175 : 520 + Math.random() * 60, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(isError ? 95 : 190, audioCtx.currentTime + 0.035);

            gain.gain.setValueAtTime(isError ? 0.08 : 0.045, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.045);
        } catch {
            // Audio blocked or unsupported
        }
    }

    /* -----------------------------------------------------
       6. Text Generation Engine
    ----------------------------------------------------- */

    function buildWords(count, difficulty, withPunctuation, withNumbers) {
        const bank = WORD_BANKS[difficulty] || WORD_BANKS.easy;
        const result = [];
        let last = "";
        let startSentence = true;
        const puncs = [",", ".", ";", "?", "!"];

        for (let i = 0; i < count; i++) {
            if (withNumbers && Math.random() < 0.22) {
                const len = Math.random() < 0.5 ? 2 : 4;
                const min = Math.pow(10, len - 1);
                const max = Math.pow(10, len) - 1;
                result.push(String(Math.floor(min + Math.random() * (max - min))));
                startSentence = false;
                continue;
            }

            let word = pick(bank);
            while (word === last && bank.length > 1) word = pick(bank);
            last = word;

            if (withPunctuation) {
                if (startSentence) {
                    word = word.charAt(0).toUpperCase() + word.slice(1);
                    startSentence = false;
                }
                if (i < count - 1 && Math.random() < 0.22) {
                    const p = pick(puncs);
                    word += p;
                    if (p === "." || p === "?" || p === "!") startSentence = true;
                } else if (i === count - 1 && !/[.?!]$/.test(word)) {
                    word += ".";
                }
            }
            result.push(word);
        }
        return result.join(" ");
    }

    function buildSentences(wordTarget, difficulty) {
        const bank = SENTENCE_BANKS[difficulty] || SENTENCE_BANKS.easy;
        const picked = [];
        let totalWords = 0;
        let last = "";

        while (totalWords < wordTarget) {
            let s = pick(bank);
            while (s === last && bank.length > 1) s = pick(bank);
            last = s;
            picked.push(s);
            totalWords += s.split(/\s+/).length;
        }
        const words = picked.join(" ").split(/\s+/);
        if (config.mode === "words") {
            return words.slice(0, wordTarget).join(" ");
        }
        return picked.join(" ");
    }

    function buildNumbers(count) {
        const out = [];
        for (let i = 0; i < count; i++) {
            const digits = 1 + Math.floor(Math.random() * 4);
            const min = digits === 1 ? 0 : Math.pow(10, digits - 1);
            const max = Math.pow(10, digits) - 1;
            let token = String(Math.floor(min + Math.random() * (max - min + 1)));
            if (Math.random() < 0.14) token += "." + Math.floor(Math.random() * 99);
            out.push(token);
        }
        return out.join(" ");
    }

    function generatePromptChunk(wordCount) {
        const { difficulty, textMode } = config;
        switch (textMode) {
            case "sentences":
                return buildSentences(wordCount, difficulty);
            case "punctuation":
                return buildWords(wordCount, difficulty, true, false);
            case "numbers":
                return buildNumbers(wordCount);
            case "mixed":
                return buildWords(wordCount, difficulty, true, true);
            case "words":
            default:
                return buildWords(wordCount, difficulty, false, false);
        }
    }

    function generateInitialText() {
        const targetWordCount = config.mode === "words"
            ? config.wordAmount
            : Math.max(55, config.timeAmount * 2);
        return generatePromptChunk(targetWordCount);
    }

    function renderTextStream(text, append = false) {
        const frag = document.createDocumentFragment();
        const startIndex = append ? charSpans.length : 0;

        if (!append) {
            el.textStream.innerHTML = "";
            charSpans = [];
            el.textStream.style.transform = "translateY(0px)";
        }

        const slice = append ? text.slice(startIndex) : text;
        for (let i = 0; i < slice.length; i++) {
            const span = document.createElement("span");
            span.className = "char";
            span.textContent = slice[i];
            frag.appendChild(span);
            charSpans.push(span);
        }
        el.textStream.appendChild(frag);
    }

    /* -----------------------------------------------------
       7. Navigation & View Switching
    ----------------------------------------------------- */

    function switchView(viewName) {
        activeView = viewName;

        $$(".view").forEach((section) => {
            section.hidden = section.dataset.view !== viewName;
        });

        $$(".nav-link").forEach((link) => {
            link.classList.toggle("active", link.dataset.nav === viewName);
        });

        el.navLinksWrap.classList.remove("open");
        el.mobileMenuBtn.setAttribute("aria-expanded", "false");

        if (viewName === "home") {
            renderHomeStats();
        } else if (viewName === "test") {
            updateCaretPosition();
            if (!testFinished) focusTypingInput();
        } else if (viewName === "leaderboard") {
            renderLeaderboard();
        } else if (viewName === "statistics") {
            renderStatistics();
        } else if (viewName === "settings") {
            syncSettingsUI();
        }
    }

    /* -----------------------------------------------------
       8. Settings Application
    ----------------------------------------------------- */

    function applySettings() {
        el.html.setAttribute("data-theme", settings.theme);
        if (settings.theme !== "light") {
            settings.lastDarkTheme = settings.theme;
        }
        el.html.style.setProperty("--typing-font", settings.fontFamily);
        el.html.style.setProperty("--typing-size", settings.fontSize);

        el.smoothCaret.classList.toggle("instant", !settings.smoothCaret);
        el.liveStats.hidden = !settings.showLiveStats;

        const hintMap = {
            "tab-enter": "tab + enter",
            "ctrl-shift-r": "ctrl + shift + r",
            "alt-r": "alt + r"
        };
        const hintText = hintMap[settings.restartShortcut] || "tab + enter";
        if (el.restartShortcutHintWrap) {
            el.restartShortcutHintWrap.innerHTML = hintText
                .split(" + ")
                .map((k) => `<kbd>${k}</kbd>`)
                .join(" + ") + " restart";
        }

        saveJSON(STORAGE_KEYS.settings, settings);
        requestAnimationFrame(updateCaretPosition);

        if (activeView === "statistics") renderProgressChart();
        if (activeView === "test" && testFinished) drawResultsChart();
    }

    function syncSettingsUI() {
        el.settingUsername.value = settings.username;
        el.settingFontSize.value = settings.fontSize;
        el.settingFontFamily.value = settings.fontFamily;
        el.settingSound.checked = settings.sound;
        el.settingSmoothCaret.checked = settings.smoothCaret;
        el.settingLiveStats.checked = settings.showLiveStats;
        el.settingRestartShortcut.value = settings.restartShortcut;

        $$("#settingTheme .swatch-btn").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.themeValue === settings.theme);
        });
    }

    /* -----------------------------------------------------
       9. Configuration Toolbar
    ----------------------------------------------------- */

    function renderAmountOptions() {
        const values = config.mode === "time" ? TIME_OPTIONS : WORD_OPTIONS;
        const selected = config.mode === "time" ? config.timeAmount : config.wordAmount;

        el.amountOptions.innerHTML = values
            .map((val) => {
                const isActive = val === selected ? "active" : "";
                return `<button class="config-btn ${isActive}" type="button" data-amount="${val}">${val}</button>`;
            })
            .join("");
    }

    function syncConfigUI() {
        $$("#configBar [data-mode]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.mode === config.mode);
        });
        renderAmountOptions();
        $$("#difficultyOptions [data-difficulty]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.difficulty === config.difficulty);
        });
        $$("#textModeOptions [data-textmode]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.textmode === config.textMode);
        });
        saveJSON(STORAGE_KEYS.config, config);
    }

    /* -----------------------------------------------------
       10. Caret & Auto-Scrolling
    ----------------------------------------------------- */

    function updateCaretPosition() {
        if (!charSpans.length) return;
        const idx = Math.min(typedValue.length, charSpans.length - 1);
        const span = charSpans[idx];
        if (!span) return;

        const caretX = typedValue.length >= charSpans.length
            ? span.offsetLeft + span.offsetWidth
            : span.offsetLeft;
        const caretY = span.offsetTop;

        const lineHeight = parseFloat(getComputedStyle(el.textStream).lineHeight) || 44;
        const lineIndex = Math.floor(caretY / lineHeight);
        const scrollLines = Math.max(0, lineIndex - 1);
        const scrollOffset = scrollLines * lineHeight;

        el.textStream.style.transform = `translateY(-${scrollOffset}px)`;
        const adjustedY = caretY - scrollOffset + (lineHeight - el.smoothCaret.offsetHeight) / 2;

        el.smoothCaret.style.transform = `translate(${caretX}px, ${Math.max(0, adjustedY)}px)`;
    }

    function pulseCaretTyping() {
        el.smoothCaret.classList.add("typing");
        clearTimeout(caretIdleTimer);
        caretIdleTimer = setTimeout(() => {
            el.smoothCaret.classList.remove("typing");
        }, 480);
    }

    /* -----------------------------------------------------
       11. Typing Engine & Metrics
    ----------------------------------------------------- */

    function focusTypingInput() {
        if (testFinished) return;
        el.typingInput.focus({ preventScroll: true });
        el.typingViewport.classList.remove("blurred");
        el.focusOverlay.hidden = true;
    }

    function resetTest(regenerate = true) {
        clearInterval(timerId);
        timerId = null;

        testStarted = false;
        testFinished = false;
        startTimestamp = null;
        elapsedSeconds = 0;
        remainingSeconds = config.timeAmount;

        typedValue = "";
        el.typingInput.value = "";
        el.typingInput.disabled = false;

        totalKeystrokes = 0;
        correctKeystrokes = 0;
        prevInputLength = 0;
        timeline = [];
        errorsThisSecond = 0;

        el.configBar.classList.remove("dimmed");
        el.typingStage.hidden = false;
        el.resultsPanel.hidden = true;

        if (regenerate || !targetText) {
            targetText = generateInitialText();
            renderTextStream(targetText, false);
        } else {
            charSpans.forEach((span) => span.classList.remove("correct", "incorrect", "space-error"));
            el.textStream.style.transform = "translateY(0px)";
        }

        updateLiveStatsUI();
        requestAnimationFrame(updateCaretPosition);
        if (activeView === "test") focusTypingInput();
    }

    function getCurrentMetrics() {
        let correct = 0;
        let incorrect = 0;

        for (let i = 0; i < typedValue.length; i++) {
            if (typedValue[i] === targetText[i]) {
                correct++;
            } else {
                incorrect++;
            }
        }

        const nowElapsed = testStarted && startTimestamp
            ? Math.max(0.25, (performance.now() - startTimestamp) / 1000)
            : elapsedSeconds;

        const wpm = nowElapsed > 0 ? (correct / 5) / (nowElapsed / 60) : 0;
        const rawWpm = nowElapsed > 0 ? (totalKeystrokes / 5) / (nowElapsed / 60) : 0;
        const accuracy = totalKeystrokes > 0 ? (correctKeystrokes / totalKeystrokes) * 100 : 100;

        return {
            correct,
            incorrect,
            totalTyped: typedValue.length,
            wpm: Math.max(0, wpm),
            rawWpm: Math.max(0, rawWpm),
            accuracy: clamp(accuracy, 0, 100),
            elapsed: nowElapsed
        };
    }

    function updateLiveStatsUI() {
        const m = getCurrentMetrics();

        if (config.mode === "time") {
            el.liveProgress.textContent = Math.max(0, remainingSeconds);
            el.liveProgressLabel.textContent = "TIME LEFT";
        } else {
            const wordsDone = typedValue.trim()
                ? typedValue.trim().split(/\s+/).length
                : 0;
            el.liveProgress.textContent = `${Math.min(wordsDone, config.wordAmount)}/${config.wordAmount}`;
            el.liveProgressLabel.textContent = "WORDS";
        }

        el.liveWpm.textContent = testStarted ? Math.round(m.wpm) : 0;
        el.liveAccuracy.textContent = m.accuracy.toFixed(1) + "%";
        el.liveCorrect.textContent = m.correct;
        el.liveIncorrect.textContent = m.incorrect;
        el.liveTotal.textContent = m.totalTyped;
    }

    function updateCharacterClasses() {
        const len = typedValue.length;
        for (let i = 0; i < charSpans.length; i++) {
            const span = charSpans[i];
            if (i < len) {
                const isMatch = typedValue[i] === targetText[i];
                if (isMatch) {
                    span.classList.add("correct");
                    span.classList.remove("incorrect", "space-error");
                } else {
                    span.classList.remove("correct");
                    if (targetText[i] === " ") {
                        span.classList.add("space-error");
                        span.classList.remove("incorrect");
                    } else {
                        span.classList.add("incorrect");
                        span.classList.remove("space-error");
                    }
                }
            } else {
                span.classList.remove("correct", "incorrect", "space-error");
            }
        }
    }

    function startTimer() {
        testStarted = true;
        startTimestamp = performance.now();
        el.configBar.classList.add("dimmed");

        timerId = setInterval(() => {
            elapsedSeconds++;
            const m = getCurrentMetrics();
            timeline.push({
                sec: elapsedSeconds,
                wpm: Math.round(m.wpm),
                raw: Math.round(m.rawWpm),
                errors: errorsThisSecond
            });
            errorsThisSecond = 0;

            if (config.mode === "time") {
                remainingSeconds = config.timeAmount - elapsedSeconds;
                if (remainingSeconds <= 0) {
                    remainingSeconds = 0;
                    updateLiveStatsUI();
                    finishTest();
                    return;
                }
            }
            updateLiveStatsUI();
        }, 1000);
    }

    function maybeExtendTextForTimeMode() {
        if (config.mode !== "time") return;
        const remainingChars = targetText.length - typedValue.length;
        if (remainingChars < 90) {
            const extra = " " + generatePromptChunk(35);
            targetText += extra;
            renderTextStream(targetText, true);
        }
    }

    function handleTypingInput() {
        if (testFinished) return;

        let value = el.typingInput.value;
        if (value.length > targetText.length) {
            value = value.slice(0, targetText.length);
            el.typingInput.value = value;
        }

        if (!testStarted && value.length > 0) {
            startTimer();
        }

        // Honest keystroke accounting
        if (value.length > prevInputLength) {
            let addedError = false;
            for (let i = prevInputLength; i < value.length; i++) {
                totalKeystrokes++;
                if (value[i] === targetText[i]) {
                    correctKeystrokes++;
                } else {
                    errorsThisSecond++;
                    addedError = true;
                }
            }
            playKeySound(addedError);
        } else if (value.length < prevInputLength) {
            playKeySound(false);
        }

        prevInputLength = value.length;
        typedValue = value;

        maybeExtendTextForTimeMode();
        updateCharacterClasses();
        pulseCaretTyping();
        updateCaretPosition();
        updateLiveStatsUI();

        if (config.mode === "words" && typedValue.length === targetText.length) {
            finishTest();
        }
    }

    function computeConsistency(samples) {
        if (samples.length < 2) return 100;
        const vals = samples.map((s) => s.wpm);
        const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
        if (mean <= 0) return 0;
        const variance = vals.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / vals.length;
        const stdDev = Math.sqrt(variance);
        const cv = (stdDev / mean) * 100;
        return clamp(Math.round(100 - cv), 0, 100);
    }

    function finishTest() {
        if (testFinished) return;
        testFinished = true;
        clearInterval(timerId);
        timerId = null;

        el.typingInput.disabled = true;
        el.configBar.classList.remove("dimmed");

        const exactElapsed = startTimestamp
            ? Math.max(1, (performance.now() - startTimestamp) / 1000)
            : (config.mode === "time" ? config.timeAmount : 1);

        const durationSec = config.mode === "time" ? config.timeAmount : Math.round(exactElapsed);

        let correct = 0;
        let incorrect = 0;
        for (let i = 0; i < typedValue.length; i++) {
            if (typedValue[i] === targetText[i]) correct++;
            else incorrect++;
        }

        const finalWpm = Math.round((correct / 5) / (exactElapsed / 60));
        const finalRaw = Math.round((totalKeystrokes / 5) / (exactElapsed / 60));
        const finalAcc = totalKeystrokes > 0
            ? Number(clamp((correctKeystrokes / totalKeystrokes) * 100, 0, 100).toFixed(1))
            : 100;

        const wordsTyped = typedValue.trim()
            ? typedValue.trim().split(/\s+/).length
            : 0;

        // Ensure final point is represented in timeline
        if (timeline.length === 0 || timeline[timeline.length - 1].sec < Math.round(exactElapsed)) {
            timeline.push({
                sec: Math.max(1, Math.round(exactElapsed)),
                wpm: finalWpm,
                raw: finalRaw,
                errors: errorsThisSecond
            });
        }

        const consistency = computeConsistency(timeline);
        const modeLabel = config.mode === "time"
            ? `${config.timeAmount}s`
            : `${config.wordAmount}w`;

        const session = {
            id: Date.now(),
            date: new Date().toISOString(),
            mode: config.mode,
            modeLabel,
            difficulty: config.difficulty,
            textMode: config.textMode,
            wpm: finalWpm,
            rawWpm: finalRaw,
            accuracy: finalAcc,
            correct,
            incorrect,
            wordsTyped,
            duration: durationSec,
            consistency
        };

        history.push(session);
        if (history.length > 200) history = history.slice(-200);
        saveJSON(STORAGE_KEYS.history, history);

        renderResults(session);
        renderHomeStats();
    }

    function renderResults(session) {
        el.resWpm.textContent = session.wpm;
        el.resAccuracy.textContent = session.accuracy.toFixed(1) + "%";
        el.resCorrect.textContent = session.correct;
        el.resIncorrect.textContent = session.incorrect;
        el.resWords.textContent = session.wordsTyped;
        el.resDuration.textContent = session.duration + "s";
        el.resConsistency.textContent = session.consistency + "%";
        el.resConfig.textContent = `${session.modeLabel} · ${session.difficulty} · ${session.textMode}`;

        el.typingStage.hidden = true;
        el.resultsPanel.hidden = false;

        requestAnimationFrame(drawResultsChart);
    }

    /* -----------------------------------------------------
       12. Canvas Charts (HiDPI Crisp Rendering)
    ----------------------------------------------------- */

    function setupCanvas(canvas) {
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        const width = Math.max(240, rect.width);
        const height = Math.max(140, rect.height);
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { ctx, width, height };
    }

    function drawResultsChart() {
        if (!el.resultsChart || el.resultsPanel.hidden) return;
        const { ctx, width, height } = setupCanvas(el.resultsChart);
        ctx.clearRect(0, 0, width, height);

        const data = timeline.length ? timeline : [{ sec: 1, wpm: 0, raw: 0, errors: 0 }];
        const pad = { top: 14, right: 16, bottom: 26, left: 38 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;

        const maxVal = Math.max(40, ...data.map((d) => Math.max(d.wpm, d.raw)));
        const yMax = Math.ceil(maxVal / 20) * 20;

        const borderColor = getThemeColor("--border");
        const mutedColor = getThemeColor("--text-muted");
        const accentColor = getThemeColor("--accent");
        const errColor = getThemeColor("--incorrect");

        // Horizontal gridlines & Y labels
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1;
        ctx.fillStyle = mutedColor;
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";

        const ySteps = 4;
        for (let i = 0; i <= ySteps; i++) {
            const val = Math.round((yMax / ySteps) * i);
            const y = pad.top + plotH - (i / ySteps) * plotH;
            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(width - pad.right, y);
            ctx.stroke();
            ctx.fillText(String(val), pad.left - 8, y);
        }

        const xFor = (idx) => {
            if (data.length === 1) return pad.left + plotW / 2;
            return pad.left + (idx / (data.length - 1)) * plotW;
        };
        const yFor = (val) => pad.top + plotH - (val / yMax) * plotH;

        // X axis labels
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        const labelStep = Math.max(1, Math.ceil(data.length / 8));
        data.forEach((d, idx) => {
            if (idx % labelStep === 0 || idx === data.length - 1) {
                ctx.fillText(`${d.sec}s`, xFor(idx), pad.top + plotH + 8);
            }
        });

        // Raw WPM line (dashed)
        ctx.save();
        ctx.strokeStyle = mutedColor;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        data.forEach((d, i) => {
            const x = xFor(i);
            const y = yFor(d.raw);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.restore();

        // Main WPM line
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        data.forEach((d, i) => {
            const x = xFor(i);
            const y = yFor(d.wpm);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Error markers
        data.forEach((d, i) => {
            if (d.errors > 0) {
                const x = xFor(i);
                const y = yFor(d.wpm);
                ctx.fillStyle = errColor;
                ctx.beginPath();
                ctx.arc(x, y, 3.5, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // Endpoint dot
        const last = data[data.length - 1];
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(xFor(data.length - 1), yFor(last.wpm), 4, 0, Math.PI * 2);
        ctx.fill();
    }

    function drawProgressChart() {
        if (!el.progressChart) return;
        const { ctx, width, height } = setupCanvas(el.progressChart);
        ctx.clearRect(0, 0, width, height);

        const sessions = history.slice(-30);
        const mutedColor = getThemeColor("--text-muted");
        const borderColor = getThemeColor("--border");
        const accentColor = getThemeColor("--accent");
        const correctColor = getThemeColor("--correct");

        if (sessions.length === 0) {
            ctx.fillStyle = mutedColor;
            ctx.font = "13px 'Inter', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("No completed sessions yet — finish a typing test to see your chart.", width / 2, height / 2);
            el.progressChartCaption.textContent = "Complete a test to plot your progress";
            return;
        }

        el.progressChartCaption.textContent = `Last ${sessions.length} session${sessions.length === 1 ? "" : "s"} · WPM (amber) & Accuracy (green)`;

        const pad = { top: 18, right: 20, bottom: 28, left: 40 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;

        const maxWpm = Math.max(40, ...sessions.map((s) => s.wpm));
        const yMax = Math.ceil(maxWpm / 20) * 20;

        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1;
        ctx.fillStyle = mutedColor;
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";

        for (let i = 0; i <= 4; i++) {
            const val = Math.round((yMax / 4) * i);
            const y = pad.top + plotH - (i / 4) * plotH;
            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(width - pad.right, y);
            ctx.stroke();
            ctx.fillText(String(val), pad.left - 8, y);
        }

        const xFor = (i) => sessions.length === 1
            ? pad.left + plotW / 2
            : pad.left + (i / (sessions.length - 1)) * plotW;

        // Accuracy line (subtle green, mapped 0-100%)
        ctx.strokeStyle = correctColor;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        sessions.forEach((s, i) => {
            const x = xFor(i);
            const y = pad.top + plotH - (s.accuracy / 100) * plotH;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.globalAlpha = 1;

        // WPM line
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = "round";
        ctx.beginPath();
        sessions.forEach((s, i) => {
            const x = xFor(i);
            const y = pad.top + plotH - (s.wpm / yMax) * plotH;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Points & X axis labels
        ctx.fillStyle = accentColor;
        sessions.forEach((s, i) => {
            const x = xFor(i);
            const y = pad.top + plotH - (s.wpm / yMax) * plotH;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.fillStyle = mutedColor;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        const step = Math.max(1, Math.ceil(sessions.length / 8));
        sessions.forEach((_, i) => {
            if (i % step === 0 || i === sessions.length - 1) {
                ctx.fillText(`#${i + 1}`, xFor(i), pad.top + plotH + 8);
            }
        });
    }

    /* -----------------------------------------------------
       13. Home, Statistics & Leaderboard Rendering
    ----------------------------------------------------- */

    function getSummaryStats() {
        const total = history.length;
        if (!total) {
            return { total: 0, bestWpm: 0, avgWpm: 0, avgAcc: 0, totalTime: 0 };
        }
        const bestWpm = Math.max(...history.map((s) => s.wpm));
        const avgWpm = Math.round(history.reduce((sum, s) => sum + s.wpm, 0) / total);
        const avgAcc = history.reduce((sum, s) => sum + s.accuracy, 0) / total;
        const totalTime = history.reduce((sum, s) => sum + s.duration, 0);
        return { total, bestWpm, avgWpm, avgAcc, totalTime };
    }

    function renderHomeStats() {
        const s = getSummaryStats();
        el.homeBestWpm.innerHTML = `${s.bestWpm} <small>WPM</small>`;
        el.homeTotalTests.textContent = s.total;
        el.homeAvgAccuracy.textContent = s.total ? s.avgAcc.toFixed(1) + "%" : "—";
    }

    function renderStatistics() {
        const s = getSummaryStats();
        el.statTotalTests.textContent = s.total;
        el.statBestWpm.innerHTML = `${s.bestWpm} <small>WPM</small>`;
        el.statAvgWpm.textContent = s.avgWpm;
        el.statAvgAccuracy.textContent = s.total ? s.avgAcc.toFixed(1) + "%" : "0%";
        el.statTotalTime.textContent = formatDuration(s.totalTime);

        const recent = history.slice().reverse().slice(0, 25);
        el.historyCount.textContent = `${history.length} session${history.length === 1 ? "" : "s"}`;

        if (!recent.length) {
            el.historyBody.innerHTML = `<tr><td colspan="6" class="empty-row">No sessions recorded yet. Start a typing test to build your history.</td></tr>`;
        } else {
            el.historyBody.innerHTML = recent.map((item) => `
                <tr>
                    <td>${formatDate(item.date)}</td>
                    <td>${item.modeLabel} · ${item.difficulty}</td>
                    <td class="num accent">${item.wpm}</td>
                    <td class="num">${item.accuracy.toFixed(1)}%</td>
                    <td class="num">${item.consistency}%</td>
                    <td class="num">${item.duration}s</td>
                </tr>
            `).join("");
        }

        requestAnimationFrame(drawProgressChart);
    }

    function renderLeaderboard() {
        let rows = SAMPLE_LEADERBOARD.slice();

        // Merge user's best local entry matching the active filter
        const matchingLocal = activeLbFilter === "all"
            ? history
            : history.filter((h) => h.modeLabel === activeLbFilter);

        if (matchingLocal.length > 0) {
            const best = matchingLocal.reduce((a, b) => (b.wpm > a.wpm ? b : a));
            rows.push({
                username: settings.username.trim() || "Guest",
                wpm: best.wpm,
                accuracy: best.accuracy,
                duration: best.modeLabel,
                source: "you"
            });
        }

        if (activeLbFilter !== "all") {
            rows = rows.filter((r) => r.duration === activeLbFilter);
        }

        rows.sort((a, b) => b.wpm - a.wpm || b.accuracy - a.accuracy);

        if (!rows.length) {
            el.leaderboardBody.innerHTML = `<tr><td colspan="5" class="empty-row">No entries for this duration yet.</td></tr>`;
            return;
        }

        el.leaderboardBody.innerHTML = rows.map((row, idx) => {
            const rank = idx + 1;
            const isYou = row.source === "you";
            const safeName = row.username
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;");
            return `
                <tr class="${isYou ? "is-you" : ""}">
                    <td><span class="rank-badge ${rank === 1 ? "rank-1" : ""}">${rank}</span></td>
                    <td>${safeName}${isYou ? `<span class="user-tag">You · Local</span>` : ""}</td>
                    <td class="num accent">${row.wpm}</td>
                    <td class="num">${row.accuracy.toFixed(1)}%</td>
                    <td class="num">${row.duration}</td>
                </tr>
            `;
        }).join("");
    }

    /* -----------------------------------------------------
       14. Event Listeners
    ----------------------------------------------------- */

    function bindEvents() {
        // Navigation buttons
        document.addEventListener("click", (e) => {
            const navBtn = e.target.closest("[data-nav]");
            if (navBtn) {
                switchView(navBtn.dataset.nav);
            }
        });

        // Mobile menu
        el.mobileMenuBtn.addEventListener("click", () => {
            const isOpen = el.navLinksWrap.classList.toggle("open");
            el.mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
        });

        // Theme quick toggle
        el.themeToggleBtn.addEventListener("click", () => {
            settings.theme = settings.theme === "light"
                ? (settings.lastDarkTheme || "amber")
                : "light";
            applySettings();
            if (activeView === "settings") syncSettingsUI();
        });

        // Config bar
        el.configBar.addEventListener("click", (e) => {
            const btn = e.target.closest(".config-btn");
            if (!btn) return;

            if (btn.dataset.mode) {
                config.mode = btn.dataset.mode;
            } else if (btn.dataset.amount) {
                const val = Number(btn.dataset.amount);
                if (config.mode === "time") config.timeAmount = val;
                else config.wordAmount = val;
            } else if (btn.dataset.difficulty) {
                config.difficulty = btn.dataset.difficulty;
            } else if (btn.dataset.textmode) {
                config.textMode = btn.dataset.textmode;
            }

            syncConfigUI();
            resetTest(true);
        });

        // Typing input & focus
        el.typingViewport.addEventListener("click", focusTypingInput);
        el.typingInput.addEventListener("input", handleTypingInput);

        el.typingInput.addEventListener("focus", () => {
            el.typingViewport.classList.remove("blurred");
            el.focusOverlay.hidden = true;
        });

        el.typingInput.addEventListener("blur", () => {
            if (activeView === "test" && !testFinished) {
                el.typingViewport.classList.add("blurred");
                el.focusOverlay.hidden = false;
            }
        });

        // Stage & Result buttons
        el.restartBtn.addEventListener("click", () => resetTest(false));
        el.newPromptBtn.addEventListener("click", () => resetTest(true));
        el.resTryAgainBtn.addEventListener("click", () => resetTest(false));
        el.resNewTestBtn.addEventListener("click", () => resetTest(true));
        el.resStatsBtn.addEventListener("click", () => switchView("statistics"));

        el.resCopyBtn.addEventListener("click", async () => {
            const latest = history[history.length - 1];
            if (!latest) return;
            const summary = `TypeFlow Result — ${latest.wpm} WPM | ${latest.accuracy.toFixed(1)}% Acc | ${latest.consistency}% Consistency | ${latest.modeLabel} (${latest.difficulty}, ${latest.textMode})`;
            try {
                await navigator.clipboard.writeText(summary);
                showToast("Results copied to clipboard");
            } catch {
                showToast("Could not copy results");
            }
        });

        // Leaderboard filter
        el.lbFilters.addEventListener("click", (e) => {
            const pill = e.target.closest(".pill");
            if (!pill) return;
            activeLbFilter = pill.dataset.filter;
            $$("#lbFilters .pill").forEach((p) => p.classList.toggle("active", p === pill));
            renderLeaderboard();
        });

        // Clear history
        el.clearHistoryBtn.addEventListener("click", () => {
            if (!history.length) return;
            if (window.confirm("Clear all saved typing history from this browser?")) {
                history = [];
                saveJSON(STORAGE_KEYS.history, history);
                renderStatistics();
                renderHomeStats();
                showToast("History cleared");
            }
        });

        // Settings controls
        el.settingUsername.addEventListener("input", () => {
            settings.username = el.settingUsername.value.slice(0, 24) || "Guest";
            saveJSON(STORAGE_KEYS.settings, settings);
        });

        el.settingTheme.addEventListener("click", (e) => {
            const btn = e.target.closest(".swatch-btn");
            if (!btn) return;
            settings.theme = btn.dataset.themeValue;
            applySettings();
            syncSettingsUI();
        });

        el.settingFontSize.addEventListener("change", () => {
            settings.fontSize = el.settingFontSize.value;
            applySettings();
        });

        el.settingFontFamily.addEventListener("change", () => {
            settings.fontFamily = el.settingFontFamily.value;
            applySettings();
        });

        el.settingSound.addEventListener("change", () => {
            settings.sound = el.settingSound.checked;
            applySettings();
        });

        el.settingSmoothCaret.addEventListener("change", () => {
            settings.smoothCaret = el.settingSmoothCaret.checked;
            applySettings();
        });

        el.settingLiveStats.addEventListener("change", () => {
            settings.showLiveStats = el.settingLiveStats.checked;
            applySettings();
        });

        el.settingRestartShortcut.addEventListener("change", () => {
            settings.restartShortcut = el.settingRestartShortcut.value;
            applySettings();
        });

        el.resetSettingsBtn.addEventListener("click", () => {
            settings = { ...DEFAULT_SETTINGS };
            applySettings();
            syncSettingsUI();
            showToast("Settings reset to defaults");
        });

        // Global keyboard shortcuts
        document.addEventListener("keydown", (e) => {
            const isFormEl = ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName) &&
                document.activeElement !== el.typingInput;

            // Escape: exit/reset current test
            if (e.key === "Escape" && activeView === "test") {
                e.preventDefault();
                resetTest(true);
                return;
            }

            // Custom restart shortcuts
            if (activeView === "test") {
                if (settings.restartShortcut === "tab-enter") {
                    if (e.key === "Tab" && !e.shiftKey && !isFormEl) {
                        e.preventDefault();
                        tabPressedAt = Date.now();
                        return;
                    }
                    if (e.key === "Enter" && Date.now() - tabPressedAt < 900) {
                        e.preventDefault();
                        tabPressedAt = 0;
                        resetTest(true);
                        return;
                    }
                } else if (settings.restartShortcut === "ctrl-shift-r" && e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "r") {
                    e.preventDefault();
                    resetTest(true);
                    return;
                } else if (settings.restartShortcut === "alt-r" && e.altKey && e.key.toLowerCase() === "r") {
                    e.preventDefault();
                    resetTest(true);
                    return;
                }

                // Prevent accidental spacebar page scrolling when focused in typing test
                if (e.key === " " && !isFormEl) {
                    if (document.activeElement !== el.typingInput && !testFinished) {
                        e.preventDefault();
                        focusTypingInput();
                    }
                }

                // Any normal printable key auto-focuses the typing area
                if (!testFinished && !isFormEl && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1) {
                    if (document.activeElement !== el.typingInput) {
                        focusTypingInput();
                    }
                }
            }
        });

        // Redraw layout-dependent elements on resize
        window.addEventListener("resize", () => {
            if (activeView === "test") {
                if (testFinished) drawResultsChart();
                else updateCaretPosition();
            } else if (activeView === "statistics") {
                drawProgressChart();
            }
        });
    }

    /* -----------------------------------------------------
       15. Bootstrap
    ----------------------------------------------------- */

    function init() {
        applySettings();
        syncConfigUI();
        syncSettingsUI();
        renderHomeStats();
        bindEvents();
        resetTest(true);
        switchView("test");
    }

    init();
})();
