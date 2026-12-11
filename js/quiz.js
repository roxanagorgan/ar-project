// =====================================================================
// QUIZ: arăți camerei o imagine și primești o întrebare despre planeta de pe ea.
// Răspunzi cu butoanele. Întrebările sunt în content.js (QUIZ).
// =====================================================================

const quiz = {
  active: false,
  visiblePage: null,   // pagina văzută acum de cameră
  page: null,          // pagina întrebării afișate (rămâne și după ce imaginea iese din cadru)
  state: {}            // pentru fiecare pagină: { order, wrong: [], done }
};

function quizState(page) {
  if (!quiz.state[page]) {
    // amestecăm variantele o singură dată pe pagină, ca butoanele să nu „sară" la fiecare reafișare
    const order = QUIZ[page].options.slice().sort(() => Math.random() - 0.5);
    quiz.state[page] = { order, wrong: [], done: false };
  }
  return quiz.state[page];
}

function renderQuiz() {
  const panel = document.querySelector('#quiz');
  const states = Object.values(quiz.state);
  const solved = states.filter((s) => s.done).length;
  const score = states.filter((s) => s.done && s.wrong.length === 0).length;   // corecte din prima
  const optionsBox = document.querySelector('#quiz-options');
  const feedback = panel.querySelector('p');

  panel.querySelector('small').textContent = `Rezolvate: ${solved} din ${QUIZ.length} · Corecte din prima: ${score}`;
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
  quiz.page = quiz.visiblePage;
  renderQuiz();
}

function setQuizActive(active) {
  quiz.active = active;
  document.body.classList.toggle('quiz-on', active);   // CSS ascunde panourile care ar da răspunsul
  document.querySelector('#quiz').hidden = !active;
  document.querySelector('#quiz-button').textContent = active ? 'Închide quiz' : 'Quiz';
  clearSelection();
  if (active) restartQuiz();
}

window.addEventListener('DOMContentLoaded', () => {
  if (typeof AFRAME === 'undefined') return;

  document.querySelectorAll('[mindar-image-target]').forEach((target) => {
    const page = Number(target.dataset.page);
    target.addEventListener('targetFound', () => {
      quiz.visiblePage = page;
      if (quiz.active) { quiz.page = page; renderQuiz(); }
    });
    // întrebarea rămâne pe ecran: poți lăsa telefonul jos și apoi răspunde
    target.addEventListener('targetLost', () => {
      if (quiz.visiblePage === page) quiz.visiblePage = null;
    });
  });

  // butonul de quiz apare abia după ce camera a pornit
  document.querySelector('a-scene').addEventListener('arReady', () => {
    document.querySelector('#quiz-button').hidden = false;
  });
  document.querySelector('#quiz-button').addEventListener('click', () => setQuizActive(!quiz.active));
  document.querySelector('#quiz-restart').addEventListener('click', restartQuiz);
});
