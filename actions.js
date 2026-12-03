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
  $("q-type").textContent = q.type;
  $("q-prompt").textContent = enToEs ? "¿Qué significa en español?" : "What does it mean in English?";
  $("q-text").textContent = enToEs ? q.en : q.es;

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
    $("fb-title").textContent = `✅ ¡Correcto! +${gained}`;
  } else {
    streak = 0;
    if (btn) btn.classList.add("wrong");
    fb.classList.add("bad");
    $("fb-title").textContent = btn ? "❌ Incorrecto / Wrong" : "⏰ ¡Tiempo! / Time's up";
  }
  const q = questions[index];
  $("fb-text").textContent = `${q.en} = ${q.es}. ${q.explain}`;
  $("btn-next").textContent = index === questions.length - 1 ? "Ver resultado / Results ↵" : "Siguiente / Next ↵";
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
  $("rank").textContent =
    acc >= 90 ? "🏆 Maestro Bilingüe" :
      acc >= 70 ? "⚡ Estudiante Avanzado" :
        acc >= 50 ? "📘 En progreso" : "🌱 ¡Sigue practicando!";
  show("end");
}

$("btn-start").addEventListener("click", startGame);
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
