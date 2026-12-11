const quiz = {
  active: false,
  visiblePage: null,   // image currently seen by the camera
  page: null,          // image of the displayed question (stays even after it leaves the frame)
  state: {}            // for each image: { order, wrong: [], done }
};

function quizState(page) {
  if (!quiz.state[page]) {
    // shuffle the options only once
    const order = QUIZ[page].options.slice().sort(() => Math.random() - 0.5);
    quiz.state[page] = { order, wrong: [], done: false };
  }
  return quiz.state[page];
}

// The score counts only answers that were correct on the first try
function quizScore() {
  const states = Object.values(quiz.state);
  return {
    correct: states.filter((s) => s.done && s.wrong.length === 0).length,
    answered: states.filter((s) => s.done || s.wrong.length > 0).length,
    total: QUIZ.length
  };
}

// Stopwatch: measures how long the quiz takes, with no time limit.
// It stops when all questions are solved.
let quizStart = null;
let quizEnd = null;
let clockTimer = null;

function elapsedSeconds() {
  if (quizStart === null) return 0;
  return Math.floor(((quizEnd || Date.now()) - quizStart) / 1000);
}

function formatClock(seconds) {   // 75 → „1:15"
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function formatDuration(seconds) {   // 75 → „1 min 15 s"
  const min = Math.floor(seconds / 60);
  return min ? `${min} min ${seconds % 60} s` : `${seconds} s`;
}

function updateClock() {
  const clock = document.querySelector('#quiz-clock');
  if (clock) clock.textContent = `Timp: ${formatClock(elapsedSeconds())}`;
}

const RESULT_AFTER_SECONDS = 5;   // after how many seconds without an image we show the score
let resultTimer = null;

function showResult() {
  clearTimeout(resultTimer);
  const { correct, answered, total } = quizScore();
  const box = document.querySelector('#quiz-result');
  box.querySelector('strong').textContent = `${correct} din ${total}`;
  box.querySelector('p').textContent =
    `Ai răspuns corect din prima la ${correct} din ${total} întrebări` +
    (answered < total ? ` (ai încercat ${answered} din ${total})` : '') +
    `, în ${formatDuration(elapsedSeconds())}.`;
  box.hidden = false;
}

function hideResult() {
  document.querySelector('#quiz-result').hidden = true;
}

function renderQuiz() {
  const panel = document.querySelector('#quiz');
  const solved = Object.values(quiz.state).filter((s) => s.done).length;
  const score = quizScore().correct;   // correct on the first try
  const optionsBox = document.querySelector('#quiz-options');
  const feedback = panel.querySelector('p');

  // stop the stopwatch at the last question
  if (solved === QUIZ.length && quizEnd === null) quizEnd = Date.now();
  panel.querySelector('small').innerHTML = '';
  panel.querySelector('small').append(
    `Rezolvate: ${solved} din ${QUIZ.length} · Corecte din prima: ${score} · `,
    Object.assign(document.createElement('span'), { id: 'quiz-clock' })
  );
  updateClock();
  document.querySelector('#quiz-restart').hidden = solved < QUIZ.length;
  optionsBox.textContent = '';

  if (quiz.page === null) {
    panel.querySelector('h2').textContent = 'Arată camerei o imagine ca să primești o întrebare.';
    feedback.textContent = '';
    return;
  }

  const state = quizState(quiz.page);
  const correct = QUIZ[quiz.page].options[0];
  panel.querySelector('h2').textContent = QUIZ[quiz.page].question;

  state.order.forEach((option) => {
    const button = document.createElement('button');
    button.textContent = option;
    if (state.done && option === correct) button.className = 'correct';
    if (state.wrong.includes(option)) button.className = 'wrong';
    button.disabled = state.done || state.wrong.includes(option);
    button.addEventListener('click', () => {
      if (option === correct) state.done = true;
      else state.wrong.push(option);
      renderQuiz();
    });
    optionsBox.appendChild(button);
  });

  if (solved === QUIZ.length) feedback.textContent = `Quiz terminat: ${score} din ${QUIZ.length} corecte din prima.`;
  else if (state.done) feedback.textContent = 'Corect! Arată altă imagine pentru următoarea întrebare.';
  else if (state.wrong.length) feedback.textContent = 'Nu este corect. Mai încearcă.';
  else feedback.textContent = '';
}

function restartQuiz() {
  quiz.state = {};
  quizStart = Date.now();
  quizEnd = null;
  quiz.page = quiz.visiblePage;
  renderQuiz();
}

function setQuizActive(active) {
  quiz.active = active;
  clearTimeout(resultTimer);
  hideResult();
  document.body.classList.toggle('quiz-on', active);   // CSS hides the information panels
  document.querySelector('#quiz').hidden = !active;
  document.querySelector('#quiz-button').textContent = active ? 'Închide quiz' : 'Quiz';
  clearInterval(clockTimer);
  if (active) {
    restartQuiz();
    clockTimer = setInterval(updateClock, 1000);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  if (typeof AFRAME === 'undefined') return;

  document.querySelectorAll('[mindar-image-target]').forEach((target) => {
    const page = Number(target.dataset.page);
    target.addEventListener('targetFound', () => {
      quiz.visiblePage = page;
      clearTimeout(resultTimer);
      if (quiz.active) { hideResult(); quiz.page = page; renderQuiz(); }
    });
    // the question stays on screen even without an image
    target.addEventListener('targetLost', () => {
      if (quiz.visiblePage === page) quiz.visiblePage = null;
      // no image for a few seconds: show the score (if anything was answered)
      clearTimeout(resultTimer);
      resultTimer = setTimeout(() => {
        if (quiz.active && quiz.visiblePage === null && quizScore().answered > 0) showResult();
      }, RESULT_AFTER_SECONDS * 1000);
    });
  });

  // the quiz button appears after the camera starts
  document.querySelector('a-scene').addEventListener('arReady', () => {
    document.querySelector('#quiz-button').hidden = false;
  });
  document.querySelector('#quiz-button').addEventListener('click', () => {
    // on closing, show the score first
    if (quiz.active && quizScore().answered > 0) showResult();
    else setQuizActive(!quiz.active);
  });
  document.querySelector('#result-continue').addEventListener('click', hideResult);
  document.querySelector('#result-close').addEventListener('click', () => setQuizActive(false));
  document.querySelector('#quiz-restart').addEventListener('click', restartQuiz);
});
