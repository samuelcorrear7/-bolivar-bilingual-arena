"use strict";

const TIME_LIMIT = 15;

// type: idiom | vocab. Wrong options are in each target language.
const QUESTIONS = [
  {
    type: "Idiom", en: "Break the ice", es: "Romper el hielo",
    wrongEN: ["Break the glass", "Freeze the water", "Crack the code"],
    wrongES: ["Romper el vidrio", "Congelar el agua", "Descifrar el código"],
    explain: "Iniciar una conversación o aliviar la tensión en una situación social. / To ease tension when meeting people."
  },
  {
    type: "Idiom", en: "A piece of cake", es: "Pan comido",
    wrongEN: ["A slice of bread", "A sweet gift", "A birthday party"],
    wrongES: ["Un trozo de pastel", "Un regalo dulce", "Una fiesta de cumpleaños"],
    explain: "Algo muy fácil de hacer. / Something very easy to do."
  },
  {
    type: "Idiom", en: "Spill the beans", es: "Revelar el secreto",
    wrongEN: ["Cook dinner", "Drop the food", "Plant a seed"],
    wrongES: ["Cocinar la cena", "Tirar la comida", "Plantar una semilla"],
    explain: "Contar un secreto sin querer o antes de tiempo. / To reveal secret information."
  },
  {
    type: "Idiom", en: "Under the weather", es: "Sentirse mal de salud",
    wrongEN: ["Standing in the rain", "Being very cold", "Feeling extremely happy"],
    wrongES: ["Estar bajo la lluvia", "Tener mucho frío", "Sentirse muy feliz"],
    explain: "Sentirse enfermo o sin energía. / Feeling slightly ill."
  },
  {
    type: "Idiom", en: "Once in a blue moon", es: "De Pascuas a Ramos",
    wrongEN: ["Every night", "At midnight", "During a full moon"],
    wrongES: ["Todas las noches", "A medianoche", "Durante luna llena"],
    explain: "Algo que ocurre muy rara vez. / Something that happens very rarely."
  },
  {
    type: "Idiom", en: "Hit the books", es: "Ponerse a estudiar",
    wrongEN: ["Throw the books away", "Write a book", "Visit a library"],
    wrongES: ["Tirar los libros", "Escribir un libro", "Visitar una biblioteca"],
    explain: "Estudiar con seriedad e intensidad. / To study hard."
  },
  {
    type: "Idiom", en: "Cost an arm and a leg", es: "Costar un ojo de la cara",
    wrongEN: ["Cause an injury", "Be very cheap", "Need a doctor"],
    wrongES: ["Causar una lesión", "Ser muy barato", "Necesitar un médico"],
    explain: "Ser extremadamente caro. / To be very expensive."
  },
  {
    type: "Vocab", en: "Ubiquitous", es: "Omnipresente",
    wrongEN: ["Rare", "Ancient", "Invisible"],
    wrongES: ["Raro", "Antiguo", "Invisible"],
    explain: "Que parece estar en todas partes al mismo tiempo. / Present everywhere."
  },
  {
    type: "Vocab", en: "Meticulous", es: "Meticuloso",
    wrongEN: ["Careless", "Hasty", "Generous"],
    wrongES: ["Descuidado", "Apresurado", "Generoso"],
    explain: "Muy cuidadoso y atento a los detalles. / Showing great attention to detail."
  },
  {
    type: "Vocab", en: "Ephemeral", es: "Efímero",
    wrongEN: ["Eternal", "Powerful", "Silent"],
    wrongES: ["Eterno", "Poderoso", "Silencioso"],
    explain: "Que dura muy poco tiempo. / Lasting a very short time."
  },
  {
    type: "Vocab", en: "To scrutinize", es: "Escudriñar",
    wrongEN: ["To ignore", "To applaud", "To memorize"],
    wrongES: ["Ignorar", "Aplaudir", "Memorizar"],
    explain: "Examinar algo de forma minuciosa y crítica. / To examine closely and critically."
  },
  {
    type: "Vocab", en: "Ambiguous", es: "Ambiguo",
    wrongEN: ["Obvious", "Honest", "Complete"],
    wrongES: ["Obvio", "Honesto", "Completo"],
    explain: "Que puede entenderse de más de una manera. / Open to more than one interpretation."
  }
];

const $ = (id) => document.getElementById(id);
const screens = { start: $("screen-start"), game: $("screen-game"), end: $("screen-end") };

let mode = "en-es";
let questions = [], index = 0, score = 0, streak = 0, bestStreak = 0, correctCount = 0;
let timeLeft = TIME_LIMIT, timerId = null, answered = false;

// ---------- i18n (UI language, independent from game mode) ----------
const I18N = {
  es: {
    kicker: "High School · Modismos y vocabulario académico",
    subtitle: "12 preguntas · 15 segundos cada una",
    chooseMode: "Elige el modo",
    modeGroup: "Modo de juego",
    langGroup: "Idioma de la interfaz",
    start: "¡Comenzar!",
    question: "Pregunta",
    streak: "Racha",
    points: "Puntos",
    secUnit: "s",
    typeIdiom: "Modismo",
    typeVocab: "Vocabulario",
    promptEnEs: "¿Qué significa en español?",
    promptEsEn: "¿Cómo se dice en inglés?",
    correct: "✅ ¡Correcto! +{n}",
    wrong: "❌ Incorrecto",
    timeUp: "⏰ ¡Se acabó el tiempo!",
    next: "Siguiente ↵",
    results: "Ver resultado ↵",
    finalResult: "Resultado final",
    pointsLower: "puntos",
    hits: "Aciertos",
    accuracy: "Precisión",
    bestStreak: "Mejor racha",
    playAgain: "Jugar de nuevo",
    rank90: "🏆 Maestro Bilingüe",
    rank70: "⚡ Estudiante Avanzado",
    rank50: "📘 En progreso",
    rank0: "🌱 ¡Sigue practicando!",
    soundMute: "Silenciar sonido",
    soundUnmute: "Activar sonido"
  },
  en: {
    kicker: "High School · Idioms & Academic Vocabulary",
    subtitle: "12 questions · 15 seconds each",
    chooseMode: "Choose mode",
    modeGroup: "Game mode",
    langGroup: "Interface language",
    start: "Start!",
    question: "Question",
    streak: "Streak",
    points: "Points",
    secUnit: "s",
    typeIdiom: "Idiom",
    typeVocab: "Vocabulary",
    promptEnEs: "What does it mean in Spanish?",
    promptEsEn: "How do you say it in English?",
    correct: "✅ Correct! +{n}",
    wrong: "❌ Wrong",
    timeUp: "⏰ Time's up!",
    next: "Next ↵",
    results: "See results ↵",
    finalResult: "Final result",
    pointsLower: "points",
    hits: "Correct",
    accuracy: "Accuracy",
    bestStreak: "Best streak",
    playAgain: "Play again",
    rank90: "🏆 Bilingual Master",
    rank70: "⚡ Advanced Student",
    rank50: "📘 In progress",
    rank0: "🌱 Keep practicing!",
    soundMute: "Mute sound",
    soundUnmute: "Unmute sound"
  }
};

const savedLang = localStorage.getItem("bba-lang");
let lang = savedLang === "en" || savedLang === "es"
  ? savedLang
  : (navigator.language || "es").toLowerCase().startsWith("en") ? "en" : "es";

function t(key, vars = {}) {
  let s = (I18N[lang] && I18N[lang][key]) || I18N.es[key] || key;
  for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
  return s;
}

// Explanations are stored as "ES. / EN." in one string; show only the active language.
function explainFor(q) {
  const parts = q.explain.split(" / ");
  return lang === "en" && parts[1] ? parts[1] : parts[0];
}

// Dynamic UI state (so text can be re-rendered on language change without losing progress)
let lastResult = null;   // { kind: "ok"|"wrong"|"timeout", gained }
let gameOver = false;

function renderQuestionTexts() {
  if (!questions.length || !questions[index]) return;
  const q = questions[index];
  $("q-type").textContent = t(q.type === "Idiom" ? "typeIdiom" : "typeVocab");
  $("q-prompt").textContent = t(mode === "en-es" ? "promptEnEs" : "promptEsEn");
}

function renderFeedbackTexts() {
  const nextKey = questions.length && index === questions.length - 1 ? "results" : "next";
  $("btn-next").textContent = t(nextKey);
  if (!lastResult || !questions[index]) return;
  const q = questions[index];
  $("fb-title").textContent =
    lastResult.kind === "ok" ? t("correct", { n: lastResult.gained }) :
      lastResult.kind === "wrong" ? t("wrong") : t("timeUp");
  $("fb-text").textContent = `${q.en} = ${q.es}. ${explainFor(q)}`;
}

function renderEndTexts() {
  const total = questions.length;
  const acc = total ? Math.round((correctCount / total) * 100) : 0;
  $("rank").textContent = t(acc >= 90 ? "rank90" : acc >= 70 ? "rank70" : acc >= 50 ? "rank50" : "rank0");
}

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  document.querySelectorAll(".lang-btn").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  renderSoundBtn();
  renderQuestionTexts();
  renderFeedbackTexts();
  if (gameOver) renderEndTexts();
}

function setLang(l) {
  if (l === lang) return;
  lang = l;
  localStorage.setItem("bba-lang", l);
  applyLang();
  // purely presentational: timer, score, streak, options are untouched
}

// ---------- Sound (Web Audio API, no external files) ----------
let audioCtx = null;
let soundOn = localStorage.getItem("bba-sound") !== "off";

function getCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

// Play one note: freq (Hz), start offset (s), duration (s), waveform, volume
function tone(freq, start, dur, type = "sine", vol = 0.2, endFreq = null) {
  const ctx = getCtx();
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const SFX = {
  // Bright rising chime; pitch climbs with the streak
  correct(streakLevel = 1) {
    const base = 523.25 * Math.pow(1.0595, Math.min(streakLevel - 1, 7));
    tone(base, 0, 0.15, "triangle", 0.22);
    tone(base * 1.5, 0.1, 0.25, "triangle", 0.22);
  },
  // Low descending buzz
  wrong() {
    tone(220, 0, 0.3, "sawtooth", 0.15, 110);
    tone(165, 0.15, 0.35, "square", 0.1, 80);
  },
  // Three urgent beeps then a drop
  timeout() {
    [0, 0.18, 0.36].forEach((s) => tone(880, s, 0.12, "square", 0.12));
    tone(440, 0.6, 0.5, "sawtooth", 0.14, 120);
  },
  // Victory fanfare (C-E-G-C arpeggio + chord)
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.14, 0.3, "triangle", 0.22));
    [523.25, 659.25, 783.99, 1046.5].forEach((f) => tone(f, 0.6, 0.9, "sine", 0.12));
  },
  // Soft tick for the last seconds
  tick() { tone(1000, 0, 0.05, "sine", 0.08); }
};

function playSfx(name, ...args) {
  if (!soundOn) return;
  try { SFX[name](...args); } catch (e) { /* audio unavailable */ }
}

function renderSoundBtn() {
  const b = $("btn-sound");
  b.textContent = soundOn ? "🔊" : "🔇";
  b.classList.toggle("muted", !soundOn);
  b.setAttribute("aria-pressed", String(soundOn));
  b.setAttribute("aria-label", t(soundOn ? "soundMute" : "soundUnmute"));
  b.title = t(soundOn ? "soundMute" : "soundUnmute");
}

function toggleSound() {
  soundOn = !soundOn;
  localStorage.setItem("bba-sound", soundOn ? "on" : "off");
  renderSoundBtn();
  if (soundOn) tone(660, 0, 0.12, "triangle", 0.18); // confirmation blip
}

function show(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Mode selector
document.querySelectorAll(".mode").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode").forEach((b) => {
      b.classList.remove("selected");
      b.setAttribute("aria-checked", "false");
    });
    btn.classList.add("selected");
    btn.setAttribute("aria-checked", "true");
    mode = btn.dataset.mode;
  });
});

function startGame() {
  questions = shuffle(QUESTIONS);
  index = 0; score = 0; streak = 0; bestStreak = 0; correctCount = 0;
  gameOver = false; lastResult = null;
  updateHud();
  show("game");
  loadQuestion();
}

function updateHud() {
  $("score").textContent = score;
  $("streak").textContent = streak;
  $("progress").textContent = `${Math.min(index + 1, questions.length)}/${questions.length}`;
  $("streak-box").classList.toggle("hot", streak >= 3);
}

function loadQuestion() {
  answered = false;
  const q = questions[index];
  const enToEs = mode === "en-es";
  $("q-text").textContent = enToEs ? q.en : q.es;
  lastResult = null;
  renderQuestionTexts();

  const correct = enToEs ? q.es : q.en;
  const wrong = enToEs ? q.wrongES : q.wrongEN;
  const opts = shuffle([correct, ...wrong]);

  const box = $("options");
  box.innerHTML = "";
  opts.forEach((text, i) => {
    const b = document.createElement("button");
    b.className = "option";
    b.dataset.value = text;
    const key = document.createElement("span");
    key.className = "key";
    key.textContent = i + 1;
    b.append(key, document.createTextNode(text));
    b.addEventListener("click", () => answer(b, correct));
    box.appendChild(b);
  });

  $("feedback").classList.add("hidden");
  updateHud();
  startTimer();
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = TIME_LIMIT;
  const bar = $("timer-bar");
  bar.style.transition = "none";
  bar.style.width = "100%";
  bar.classList.remove("low");
  void bar.offsetWidth; // reflow
  bar.style.transition = "";
  renderTimer();
  timerId = setInterval(() => {
    timeLeft--;
    renderTimer();
    if (timeLeft > 0 && timeLeft <= 3) playSfx("tick");
    if (timeLeft <= 0) {
      clearInterval(timerId);
      answer(null, currentCorrect());
    }
  }, 1000);
}

function renderTimer() {
  $("timer-text").textContent = timeLeft;
  const bar = $("timer-bar");
  bar.style.width = `${(timeLeft / TIME_LIMIT) * 100}%`;
  bar.classList.toggle("low", timeLeft <= 5);
}

function currentCorrect() {
  const q = questions[index];
  return mode === "en-es" ? q.es : q.en;
}

function answer(btn, correct) {
  if (answered) return;
  answered = true;
  clearInterval(timerId);

  const isRight = btn && btn.dataset.value === correct;
  document.querySelectorAll(".option").forEach((o) => {
    o.disabled = true;
    if (o.dataset.value === correct) o.classList.add("correct");
  });

  const fb = $("feedback");
  fb.classList.remove("hidden", "ok", "bad");

  if (isRight) {
    streak++;
    correctCount++;
    bestStreak = Math.max(bestStreak, streak);
    const gained = 100 + Math.round((timeLeft / TIME_LIMIT) * 50) + (streak - 1) * 10;
    score += gained;
    fb.classList.add("ok");
    playSfx("correct", streak);
    lastResult = { kind: "ok", gained };
  } else {
    streak = 0;
    if (btn) btn.classList.add("wrong");
    fb.classList.add("bad");
    playSfx(btn ? "wrong" : "timeout");
    lastResult = { kind: btn ? "wrong" : "timeout", gained: 0 };
  }
  renderFeedbackTexts();
  updateHud();
  $("btn-next").focus();
}

function next() {
  index++;
  if (index >= questions.length) return endGame();
  loadQuestion();
}

function endGame() {
  const total = questions.length;
  const acc = Math.round((correctCount / total) * 100);
  $("final-score").textContent = score;
  $("final-correct").textContent = `${correctCount}/${total}`;
  $("final-accuracy").textContent = `${acc}%`;
  $("final-streak").textContent = bestStreak;
  renderEndTexts();
  gameOver = true;
  show("end");
  playSfx("win");
}

$("btn-sound").addEventListener("click", (e) => { toggleSound(); e.currentTarget.blur(); });
renderSoundBtn();
document.querySelectorAll(".lang-btn").forEach((b) =>
  b.addEventListener("click", () => { setLang(b.dataset.lang); b.blur(); }));
applyLang();
$("btn-start").addEventListener("click", () => { getCtx(); startGame(); }); // unlock audio on first gesture
$("btn-next").addEventListener("click", next);
$("btn-restart").addEventListener("click", () => show("start"));

document.addEventListener("keydown", (e) => {
  if (!screens.game.classList.contains("active")) return;
  if (!answered && e.key >= "1" && e.key <= "4") {
    const opt = document.querySelectorAll(".option")[Number(e.key) - 1];
    if (opt) opt.click();
  } else if (answered && e.key === "Enter") {
    e.preventDefault();
    next();
  }
});
