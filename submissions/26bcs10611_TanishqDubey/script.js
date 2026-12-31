(() => {
  'use strict';

  // -----------------------------
  // Word Bank & Configuration
  // -----------------------------
  const WORD_BANK = [
    'time', 'year', 'people', 'way', 'day', 'man', 'thing', 'woman', 'life', 'child',
    'world', 'school', 'state', 'family', 'student', 'group', 'country', 'problem',
    'hand', 'part', 'place', 'case', 'week', 'company', 'system', 'program', 'question',
    'work', 'number', 'night', 'point', 'home', 'water', 'room', 'mother', 'area',
    'money', 'story', 'fact', 'month', 'right', 'study', 'book', 'eye', 'word', 'side',
    'kind', 'head', 'house', 'service', 'friend', 'father', 'power', 'hour', 'game',
    'line', 'end', 'member', 'law', 'car', 'city', 'name', 'team', 'minute', 'idea',
    'body', 'back', 'parent', 'face', 'others', 'level', 'office', 'door', 'health',
    'person', 'art', 'war', 'history', 'party', 'result', 'change', 'morning', 'reason',
    'girl', 'moment', 'air', 'teacher', 'force', 'light', 'voice', 'river', 'sound',
    'paper', 'music', 'field', 'form', 'plan', 'view', 'space', 'table', 'window',
    'focus', 'speed', 'rhythm', 'typing', 'master', 'screen', 'pixel', 'frame', 'code',
    'build', 'write', 'learn', 'think', 'check', 'clear', 'clean', 'quick', 'sharp',
    'smart', 'calm', 'open', 'close', 'start', 'finish', 'move', 'turn', 'keep', 'hold',
    'find', 'give', 'tell', 'call', 'seem', 'feel', 'leave', 'mean', 'follow', 'begin',
    'small', 'large', 'great', 'early', 'young', 'simple', 'steady', 'smooth', 'bright',
    'quiet', 'heavy', 'modern', 'common', 'public', 'strong', 'better', 'across', 'behind',
    'before', 'during', 'always', 'never', 'often', 'sometimes', 'however', 'between',
    'through', 'without', 'around', 'under', 'above', 'again', 'while', 'where', 'there',
    'their', 'about', 'would', 'could', 'should', 'every', 'still', 'might', 'really',
    'almost', 'enough', 'already', 'against', 'because', 'though', 'within', 'along'
  ];

  const PUNCTUATION_ENDINGS = ['.', ',', '!', '?', ';', ':'];

  const MODE_OPTIONS = {
    time: [15, 30, 60, 120],
    words: [10, 25, 50, 100],
  };

  const STORAGE_KEYS = {
    theme: 'typemaster_theme',
    sound: 'typemaster_sound',
    pbPrefix: 'typemaster_pb_',
  };

  // -----------------------------
  // DOM References
  // -----------------------------
  const htmlEl = document.documentElement;
  const logoBtn = document.getElementById('logo-btn');
  const themeSelect = document.getElementById('theme-select');
  const soundToggle = document.getElementById('sound-toggle');
  const soundIconOn = document.getElementById('sound-icon-on');
  const soundIconOff = document.getElementById('sound-icon-off');
  const soundLabel = document.getElementById('sound-label');
  const pbValue = document.getElementById('pb-value');

  const modeToolbar = document.getElementById('mode-toolbar');
  const modeOptionsEl = document.getElementById('mode-options');
  const togglePunctuationBtn = document.getElementById('toggle-punctuation');
  const toggleNumbersBtn = document.getElementById('toggle-numbers');

  const testSection = document.getElementById('test-section');
  const resultsSection = document.getElementById('results-section');
  const liveCounter = document.getElementById('live-counter');
  const liveStats = document.getElementById('live-stats');
  const liveWpm = document.getElementById('live-wpm');
  const liveAcc = document.getElementById('live-acc');
  const capsWarning = document.getElementById('caps-warning');
  const activeModeLabel = document.getElementById('active-mode-label');

  const typingWrapper = document.getElementById('typing-wrapper');
  const wordsViewport = document.getElementById('words-viewport');
  const wordsContainer = document.getElementById('words-container');
  const caretEl = document.getElementById('caret');
  const inputField = document.getElementById('input-field');
  const resetBtn = document.getElementById('reset-btn');

  // Results elements
  const resModeLabel = document.getElementById('res-mode-label');
  const resNewPb = document.getElementById('res-new-pb');
  const resRestartBtn = document.getElementById('res-restart-btn');
  const resWpm = document.getElementById('res-wpm');
  const resAcc = document.getElementById('res-acc');
  const resRaw = document.getElementById('res-raw');
  const resConsistency = document.getElementById('res-consistency');
  const resChars = document.getElementById('res-chars');
  const resTime = document.getElementById('res-time');
  const resModifiers = document.getElementById('res-modifiers');
  const resPb = document.getElementById('res-pb');

  // -----------------------------
  // State
  // -----------------------------
  const state = {
    mode: 'time',          // 'time' | 'words'
    option: 30,            // seconds for time mode, word count for words mode
    punctuation: false,
    numbers: false,
    soundEnabled: false,

    targetText: '',
    wordCount: 0,
    allLetters: [],        // re-selected after rendering

    started: false,
    finished: false,
    startTime: 0,
    endTime: 0,
    timeLeft: 30,
    timerId: null,
    caretBlinkTimer: null,

    // Metrics
    totalTyped: 0,
    correctChars: 0,
    incorrectChars: 0,
    extraChars: 0,
    wpmSamples: [],        // sampled every second for consistency
    tabPressedAt: 0,       // for Tab + Enter shortcut
  };

  let audioCtx = null;

  // -----------------------------
  // Web Audio Sound Effects
  // -----------------------------
  function ensureAudioContext() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playKeySound(isError = false) {
    if (!state.soundEnabled) return;
    ensureAudioContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    if (isError) {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.065);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    } else {
      osc.type = 'sine';
      const pitch = 520 + (Math.random() - 0.5) * 90;
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.03);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    }
  }

  // -----------------------------
  // Storage Helpers
  // -----------------------------
  function getModeKey() {
    const mods = [];
    if (state.punctuation) mods.push('p');
    if (state.numbers) mods.push('n');
    const modSuffix = mods.length ? `_${mods.join('')}` : '';
    return `${STORAGE_KEYS.pbPrefix}${state.mode}_${state.option}${modSuffix}`;
  }

  function getPersonalBest() {
    try {
      const raw = localStorage.getItem(getModeKey());
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch {
      return null;
    }
  }

  function savePersonalBest(wpm) {
    const current = getPersonalBest();
    if (current === null || wpm > current) {
      try {
        localStorage.setItem(getModeKey(), String(wpm));
      } catch {
        // Ignore storage quota errors
      }
      return true;
    }
    return false;
  }

  function updatePbBadge() {
    const pb = getPersonalBest();
    pbValue.textContent = pb !== null ? String(pb) : '--';
  }

  function getModeLabel() {
    return `${state.mode} ${state.option}`;
  }

  function getModifiersLabel() {
    const mods = [];
    if (state.punctuation) mods.push('punctuation');
    if (state.numbers) mods.push('numbers');
    return mods.length ? mods.join(', ') : 'none';
  }

  // -----------------------------
  // Word / Sentence Generator
  // -----------------------------
  function generateWords(count) {
    const words = [];
    let capitalizeNext = state.punctuation;

    for (let i = 0; i < count; i++) {
      let word;

      // Inject a number occasionally when numbers modifier is enabled
      if (state.numbers && Math.random() < 0.14) {
        word = String(Math.floor(Math.random() * 999) + 1);
      } else {
        word = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
        // Avoid immediate duplicate word
        if (i > 0 && word === words[i - 1]) {
          word = WORD_BANK[(WORD_BANK.indexOf(word) + 1) % WORD_BANK.length];
        }
      }

      if (state.punctuation) {
        if (capitalizeNext && /^[a-z]/.test(word)) {
          word = word.charAt(0).toUpperCase() + word.slice(1);
          capitalizeNext = false;
        }

        const isLast = i === count - 1;
        if (isLast) {
          word += '.';
        } else if (Math.random() < 0.22) {
          const mark = PUNCTUATION_ENDINGS[Math.floor(Math.random() * PUNCTUATION_ENDINGS.length)];
          word += mark;
          if (mark === '.' || mark === '!' || mark === '?') {
            capitalizeNext = true;
          }
        }
      }

      words.push(word);
    }

    return words;
  }

  function renderWords() {
    const targetWordCount = state.mode === 'words'
      ? state.option
      : Math.max(80, state.option * 2);

    const words = generateWords(targetWordCount);
    state.wordCount = words.length;
    state.targetText = words.join(' ');

    // Clear container and build <span class="letter"> nodes dynamically
    wordsContainer.innerHTML = '';
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < state.targetText.length; i++) {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = state.targetText[i];
      if (i === 0) {
        span.classList.add('current');
      }
      fragment.appendChild(span);
    }

    wordsContainer.appendChild(fragment);

    // Re-select allLetters after rendering new text
    state.allLetters = Array.from(wordsContainer.querySelectorAll('.letter'));
    wordsViewport.scrollTop = 0;
    positionCaret(0);
  }

  // -----------------------------
  // Smooth Blinking Caret & Auto-Scroll
  // -----------------------------
  function pauseCaretBlink() {
    caretEl.classList.remove('blinking');
    clearTimeout(state.caretBlinkTimer);
    state.caretBlinkTimer = setTimeout(() => {
      caretEl.classList.add('blinking');
    }, 550);
  }

  function positionCaret(index) {
    const letters = state.allLetters;
    if (!letters.length) return;

    const clamped = Math.max(0, Math.min(index, letters.length - 1));
    const target = letters[clamped];
    const containerRect = wordsContainer.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    let x = targetRect.left - containerRect.left;
    const y = targetRect.top - containerRect.top + 4;
    const height = Math.max(24, targetRect.height - 8);

    // If user typed past the last letter, place caret on its right edge
    if (index >= letters.length) {
      x += targetRect.width;
    }

    caretEl.style.height = `${height}px`;
    caretEl.style.transform = `translate(${x}px, ${y}px)`;

    // Auto-scroll viewport so active line stays comfortably in view
    const lineTop = target.offsetTop;
    const viewportHeight = wordsViewport.clientHeight;
    const lineHeight = target.offsetHeight || 44;
    if (lineTop > lineHeight * 1.4) {
      const desiredScroll = Math.max(0, lineTop - lineHeight);
      if (Math.abs(wordsViewport.scrollTop - desiredScroll) > 4) {
        wordsViewport.scrollTop = desiredScroll;
      }
    } else if (wordsViewport.scrollTop !== 0 && lineTop < viewportHeight / 2) {
      wordsViewport.scrollTop = 0;
    }
  }

  // -----------------------------
  // Core Edge-Case-Safe Evaluation
  // -----------------------------
  function updateLetterDetails(inputValue) {
    const letters = state.allLetters;
    const len = inputValue.length;

    // Reset counts cleanly every evaluation so Backspace never leaves stale stats
    let correct = 0;
    let incorrect = 0;
    const extra = Math.max(0, len - letters.length);

    for (let i = 0; i < letters.length; i++) {
      const letterEl = letters[i];
      letterEl.classList.remove('correct', 'incorrect', 'space-incorrect', 'current');

      if (i < len) {
        if (inputValue[i] === letterEl.textContent) {
          letterEl.classList.add('correct');
          correct++;
        } else {
          letterEl.classList.add('incorrect');
          if (letterEl.textContent === ' ') {
            letterEl.classList.add('space-incorrect');
          }
          incorrect++;
        }
      }
    }

    // Handle empty input and out-of-bounds safely
    if (letters.length > 0) {
      const currentIndex = Math.min(len, letters.length - 1);
      letters[currentIndex].classList.add('current');
      positionCaret(len);
    }

    state.correctChars = correct;
    state.incorrectChars = incorrect;
    state.extraChars = extra;
    state.totalTyped = len;
  }

  // -----------------------------
  // Timer & Metrics
  // -----------------------------
  function getElapsedSeconds() {
    if (!state.started) return 0;
    const end = state.finished ? state.endTime : performance.now();
    return Math.max(0.01, (end - state.startTime) / 1000);
  }

  function calculateStats() {
    const elapsedSec = getElapsedSeconds();
    const minutes = Math.max(elapsedSec / 60, 1 / 60);

    const netWpm = Math.max(0, Math.round((state.correctChars / 5) / minutes));
    const rawWpm = Math.max(0, Math.round((state.totalTyped / 5) / minutes));
    const totalAttempts = state.correctChars + state.incorrectChars + state.extraChars;
    const accuracy = totalAttempts > 0
      ? Math.round((state.correctChars / totalAttempts) * 100)
      : 100;

    // Consistency from coefficient of variation of per-second WPM samples
    let consistency = 100;
    if (state.wpmSamples.length >= 2) {
      const mean = state.wpmSamples.reduce((a, b) => a + b, 0) / state.wpmSamples.length;
      if (mean > 0) {
        const variance = state.wpmSamples.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / state.wpmSamples.length;
        const stdDev = Math.sqrt(variance);
        const cv = stdDev / mean;
        consistency = Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
      }
    }

    return {
      netWpm,
      rawWpm,
      accuracy,
      consistency,
      elapsedSec,
    };
  }

  function updateLiveDisplay() {
    if (state.mode === 'time') {
      liveCounter.textContent = String(state.timeLeft);
    } else {
      const trimmed = inputField.value.trim();
      const typedWords = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
      liveCounter.textContent = `${Math.min(typedWords, state.wordCount)}/${state.wordCount}`;
    }

    if (state.started) {
      const { netWpm, accuracy } = calculateStats();
      liveWpm.textContent = String(netWpm);
      liveAcc.textContent = `${accuracy}%`;
      liveStats.classList.remove('opacity-0');
    } else {
      liveWpm.textContent = '0';
      liveAcc.textContent = '100%';
      liveStats.classList.add('opacity-0');
    }
  }

  function startTimer() {
    if (state.started || state.finished) return;
    state.started = true;
    state.startTime = performance.now();
    state.wpmSamples = [];
    liveStats.classList.remove('opacity-0');

    state.timerId = setInterval(() => {
      const stats = calculateStats();
      state.wpmSamples.push(stats.rawWpm);

      if (state.mode === 'time') {
        state.timeLeft = Math.max(0, state.option - Math.floor(stats.elapsedSec));
        updateLiveDisplay();
        if (state.timeLeft <= 0) {
          finishTest();
        }
      } else {
        updateLiveDisplay();
      }
    }, 1000);
  }

  function finishTest() {
    if (state.finished) return;
    state.finished = true;
    state.endTime = performance.now();
    clearInterval(state.timerId);
    state.timerId = null;

    if (state.mode === 'time') {
      state.timeLeft = 0;
    }

    inputField.disabled = true;
    const stats = calculateStats();
    const isNewPb = savePersonalBest(stats.netWpm);
    const pb = getPersonalBest();

    // Populate results card
    resModeLabel.textContent = getModeLabel();
    resNewPb.classList.toggle('hidden', !isNewPb);
    resWpm.textContent = String(stats.netWpm);
    resAcc.textContent = `${stats.accuracy}%`;
    resRaw.textContent = String(stats.rawWpm);
    resConsistency.textContent = `${stats.consistency}%`;
    resChars.textContent = `${state.correctChars} / ${state.incorrectChars} / ${state.extraChars}`;
    resTime.textContent = `${Math.round(stats.elapsedSec)}s`;
    resModifiers.textContent = getModifiersLabel();
    resPb.textContent = pb !== null ? `${pb} wpm` : '-- wpm';

    updatePbBadge();

    testSection.classList.add('hidden');
    resultsSection.classList.remove('hidden');
    resRestartBtn.focus();
  }

  // -----------------------------
  // Reset / Mode Switching
  // -----------------------------
  function resetTest(focusInput = true) {
    clearInterval(state.timerId);
    state.timerId = null;
    state.started = false;
    state.finished = false;
    state.startTime = 0;
    state.endTime = 0;
    state.timeLeft = state.mode === 'time' ? state.option : 0;
    state.totalTyped = 0;
    state.correctChars = 0;
    state.incorrectChars = 0;
    state.extraChars = 0;
    state.wpmSamples = [];
    state.tabPressedAt = 0;

    inputField.disabled = false;
    inputField.value = '';

    resultsSection.classList.add('hidden');
    testSection.classList.remove('hidden');

    activeModeLabel.textContent = getModeLabel();
    updatePbBadge();
    renderWords();
    updateLiveDisplay();
    caretEl.classList.add('blinking');

    if (focusInput) {
      inputField.focus();
      typingWrapper.classList.remove('unfocused');
    }
  }

  function renderModeOptions() {
    modeOptionsEl.innerHTML = '';
    const options = MODE_OPTIONS[state.mode];

    options.forEach((value) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mode-btn px-2.5 py-1 rounded-md';
      if (value === state.option) {
        btn.classList.add('active');
      }
      btn.dataset.option = String(value);
      btn.textContent = state.mode === 'time' ? `${value}s` : String(value);
      btn.addEventListener('click', () => {
        state.option = value;
        renderModeOptions();
        resetTest(true);
      });
      modeOptionsEl.appendChild(btn);
    });
  }

  // -----------------------------
  // Theme & Sound Persistence
  // -----------------------------
  function applyTheme(themeName) {
    htmlEl.setAttribute('data-theme', themeName);
    themeSelect.value = themeName;
    try {
      localStorage.setItem(STORAGE_KEYS.theme, themeName);
    } catch {
      // Ignore storage errors
    }
  }

  function applySoundSetting(enabled) {
    state.soundEnabled = enabled;
    soundToggle.setAttribute('aria-pressed', String(enabled));
    soundIconOn.classList.toggle('hidden', !enabled);
    soundIconOff.classList.toggle('hidden', enabled);
    soundLabel.textContent = enabled ? 'sound' : 'muted';
    try {
      localStorage.setItem(STORAGE_KEYS.sound, enabled ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }

  // -----------------------------
  // Event Listeners
  // -----------------------------
  inputField.addEventListener('input', (e) => {
    if (state.finished) return;

    const value = inputField.value;
    const prevLen = state.totalTyped;

    // Start timer on the very first character typed
    if (!state.started && value.length > 0) {
      startTimer();
    }

    // Play subtle audio cue on forward keystroke
    if (value.length > prevLen && e.inputType !== 'deleteContentBackward') {
      const idx = value.length - 1;
      const isError = idx >= state.allLetters.length || value[idx] !== state.allLetters[idx].textContent;
      playKeySound(isError);
    }

    pauseCaretBlink();
    updateLetterDetails(value);
    updateLiveDisplay();

    // Finish test immediately when the user completes all characters
    if (value.length >= state.allLetters.length && state.allLetters.length > 0) {
      finishTest();
    }
  });

  inputField.addEventListener('focus', () => {
    typingWrapper.classList.remove('unfocused');
    caretEl.classList.add('blinking');
    positionCaret(inputField.value.length);
  });

  inputField.addEventListener('blur', () => {
    if (!state.finished) {
      typingWrapper.classList.add('unfocused');
    }
  });

  // Prevent arrow keys / Home / End from shifting cursor inside hidden input
  inputField.addEventListener('keydown', (e) => {
    if (e.getModifierState) {
      capsWarning.classList.toggle('hidden', !e.getModifierState('CapsLock'));
    }

    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === 'Backspace') {
      playKeySound(false);
    }
  });

  // Global keyboard shortcuts: Esc or Tab + Enter to quick-restart
  document.addEventListener('keydown', (e) => {
    if (e.getModifierState) {
      capsWarning.classList.toggle('hidden', !e.getModifierState('CapsLock'));
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      resetTest(true);
      return;
    }

    if (e.key === 'Tab') {
      state.tabPressedAt = Date.now();
      return;
    }

    if (e.key === 'Enter' && Date.now() - state.tabPressedAt < 900) {
      e.preventDefault();
      resetTest(true);
      return;
    }

    // If user starts typing while unfocused on the typing view, auto-focus input
    const isModifierKey = e.ctrlKey || e.metaKey || e.altKey;
    const activeTag = document.activeElement?.tagName;
    if (
      !state.finished &&
      !isModifierKey &&
      document.activeElement !== inputField &&
      activeTag !== 'SELECT' &&
      activeTag !== 'BUTTON' &&
      e.key.length === 1
    ) {
      inputField.focus();
    }
  });

  typingWrapper.addEventListener('click', () => {
    if (!state.finished) {
      inputField.focus();
    }
  });

  resetBtn.addEventListener('click', () => resetTest(true));
  resRestartBtn.addEventListener('click', () => resetTest(true));
  logoBtn.addEventListener('click', () => resetTest(true));

  // Mode buttons (time / words)
  modeToolbar.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.dataset.mode;
      if (state.mode === nextMode) return;
      state.mode = nextMode;
      state.option = nextMode === 'time' ? 30 : 25;

      modeToolbar.querySelectorAll('[data-mode]').forEach((b) => {
        b.classList.toggle('active', b.dataset.mode === nextMode);
      });

      renderModeOptions();
      resetTest(true);
    });
  });

  // Modifiers (punctuation / numbers)
  togglePunctuationBtn.addEventListener('click', () => {
    state.punctuation = !state.punctuation;
    togglePunctuationBtn.classList.toggle('active', state.punctuation);
    resetTest(true);
  });

  toggleNumbersBtn.addEventListener('click', () => {
    state.numbers = !state.numbers;
    toggleNumbersBtn.classList.toggle('active', state.numbers);
    resetTest(true);
  });

  // Theme selector
  themeSelect.addEventListener('change', (e) => {
    applyTheme(e.target.value);
    if (!state.finished) {
      inputField.focus();
    }
  });

  // Sound toggle
  soundToggle.addEventListener('click', () => {
    applySoundSetting(!state.soundEnabled);
    if (state.soundEnabled) {
      playKeySound(false);
    }
    if (!state.finished) {
      inputField.focus();
    }
  });

  // Reposition caret smoothly on window resize
  window.addEventListener('resize', () => {
    if (!state.finished) {
      positionCaret(inputField.value.length);
    }
  });

  // -----------------------------
  // Initialization
  // -----------------------------
  document.addEventListener('DOMContentLoaded', () => {
    let savedTheme = 'serika-dark';
    let savedSound = false;
    try {
      savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || 'serika-dark';
      savedSound = localStorage.getItem(STORAGE_KEYS.sound) === '1';
    } catch {
      // Ignore storage errors
    }

    applyTheme(savedTheme);
    applySoundSetting(savedSound);
    renderModeOptions();
    resetTest(true);
  });
})();
