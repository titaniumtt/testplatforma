/**
 * Test-taking page logic
 */

let currentTest = null;
let currentQuestion = 0;
let answers = {};          // { questionId: value }
let timerInterval = null;
let secondsLeft = 0;
let studentName = '';
let startTime = null;

document.addEventListener('DOMContentLoaded', () => {
  Storage.initSampleData();

  const params = new URLSearchParams(window.location.search);
  const testId = params.get('id');

  if (!testId) {
    window.location.href = 'index.html';
    return;
  }

  currentTest = Storage.getTest(testId);
  if (!currentTest) {
    window.location.href = 'index.html';
    return;
  }

  // Show name modal
  showNameModal();
});

/* ===== NAME MODAL ===== */
function showNameModal() {
  const modal = document.getElementById('nameModal');
  document.getElementById('modalTestTitle').textContent = currentTest.title;
  document.getElementById('modalQCount').textContent = currentTest.questions.length;
  document.getElementById('modalTime').textContent = currentTest.timeLimit || '—';
  document.getElementById('modalPass').textContent = currentTest.passingScore || 60;

  modal.classList.add('active');

  setTimeout(() => {
    document.getElementById('studentNameInput').focus();
  }, 300);

  document.getElementById('studentNameInput').addEventListener('keypress', e => {
    if (e.key === 'Enter') beginTest();
  });
}

function beginTest() {
  const input = document.getElementById('studentNameInput');
  const name = input.value.trim();

  if (!name) {
    input.style.borderColor = 'var(--error)';
    input.focus();
    return;
  }

  studentName = name;
  document.getElementById('nameModal').classList.remove('active');
  initTest();
}

/* ===== INIT TEST ===== */
function initTest() {
  startTime = new Date();

  // Set up header
  document.getElementById('testTitleDisplay').textContent = currentTest.title;
  document.getElementById('studentNameDisplay').textContent = studentName;

  // Timer
  secondsLeft = (currentTest.timeLimit || 30) * 60;
  updateTimerDisplay();
  timerInterval = setInterval(tick, 1000);

  // Render first question
  renderQuestion(0);
}

/* ===== TIMER ===== */
function tick() {
  secondsLeft--;
  updateTimerDisplay();
  if (secondsLeft <= 0) {
    clearInterval(timerInterval);
    submitTest(true);
  }
}

function updateTimerDisplay() {
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const display = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const el = document.getElementById('timerDisplay');
  el.textContent = '⏱ ' + display;
  el.className = 'timer';
  if (secondsLeft <= 60) el.classList.add('danger');
  else if (secondsLeft <= 180) el.classList.add('warning');
}

/* ===== QUESTION RENDERING ===== */
function renderQuestion(idx) {
  currentQuestion = idx;
  const q = currentTest.questions[idx];
  const total = currentTest.questions.length;

  // Progress bar
  document.getElementById('progressBar').style.width = `${((idx) / total) * 100}%`;

  // Question card
  const card = document.getElementById('questionCard');
  card.innerHTML = buildQuestionHTML(q, idx, total);

  // Restore saved answer
  restoreAnswer(q);

  // Dots
  renderDots();
}

function buildQuestionHTML(q, idx, total) {
  const typeLabel = q.type === 'closed'
    ? '<span class="q-type-badge badge-closed">Yopiq</span>'
    : '<span class="q-type-badge badge-open">Ochiq</span>';

  let answerHTML = '';
  if (q.type === 'closed') {
    const opts = (q.options || []).map((opt, i) => {
      const letter = String.fromCharCode(65 + i);
      return `
        <li class="option-item">
          <input type="radio" name="q_${q.id}" id="opt_${q.id}_${i}" value="${i}">
          <label class="option-label" for="opt_${q.id}_${i}">
            <span class="option-marker">${letter}</span>
            <span>${escHtml(opt)}</span>
          </label>
        </li>
      `;
    }).join('');
    answerHTML = `<ul class="options-list">${opts}</ul>`;
  } else {
    answerHTML = `
      <div class="open-answer">
        <textarea
          class="form-control"
          id="open_${q.id}"
          rows="5"
          placeholder="Bu yerga javobingizni yozing..."
          oninput="saveOpenAnswer('${q.id}', this.value)"
        ></textarea>
      </div>
    `;
  }

  const prevDisabled = idx === 0 ? 'disabled' : '';
  const isLast = idx === total - 1;
  const nextBtn = isLast
    ? `<button class="btn btn-success btn-lg" onclick="confirmSubmit()">✅ Testni yakunlash</button>`
    : `<button class="btn btn-primary btn-lg" onclick="goNext()">Keyingisi →</button>`;

  return `
    <div class="question-number">
      Savol ${idx + 1} / ${total} ${typeLabel}
      ${q.points > 1 ? `<span class="badge badge-warning">${q.points} ball</span>` : ''}
    </div>
    <div class="question-text">${escHtml(q.question)}</div>
    ${answerHTML}
    <div class="question-nav">
      <button class="btn btn-ghost btn-lg" onclick="goPrev()" ${prevDisabled}>← Oldingi</button>
      <div class="question-dots" id="questionDots"></div>
      ${nextBtn}
    </div>
  `;
}

function renderDots() {
  const total = currentTest.questions.length;
  const dotsContainer = document.getElementById('questionDots');
  if (!dotsContainer) return;

  dotsContainer.innerHTML = currentTest.questions.map((q, i) => {
    let cls = 'q-dot';
    if (i === currentQuestion) cls += ' current';
    else if (answers[q.id] !== undefined) cls += ' answered';
    return `<span class="${cls}" onclick="goTo(${i})">${i + 1}</span>`;
  }).join('');
}

function restoreAnswer(q) {
  const saved = answers[q.id];
  if (saved === undefined) return;

  if (q.type === 'closed') {
    const radio = document.getElementById(`opt_${q.id}_${saved}`);
    if (radio) radio.checked = true;
  } else {
    const textarea = document.getElementById(`open_${q.id}`);
    if (textarea) textarea.value = saved;
  }
}

/* ===== ANSWER SAVING ===== */
function saveCurrentAnswer() {
  const q = currentTest.questions[currentQuestion];
  if (q.type === 'closed') {
    const radio = document.querySelector(`input[name="q_${q.id}"]:checked`);
    if (radio) answers[q.id] = parseInt(radio.value);
  }
  // open answers are saved via oninput
}

function saveOpenAnswer(qId, value) {
  answers[qId] = value;
  renderDots();
}

/* ===== NAVIGATION ===== */
function goPrev() {
  saveCurrentAnswer();
  if (currentQuestion > 0) renderQuestion(currentQuestion - 1);
}

function goNext() {
  saveCurrentAnswer();
  if (currentQuestion < currentTest.questions.length - 1) renderQuestion(currentQuestion + 1);
}

function goTo(idx) {
  saveCurrentAnswer();
  renderQuestion(idx);
}

/* ===== SUBMIT ===== */
function confirmSubmit() {
  saveCurrentAnswer();

  const answered = Object.keys(answers).length;
  const total = currentTest.questions.length;

  if (answered < total) {
    const modal = document.getElementById('confirmModal');
    document.getElementById('confirmMsg').textContent =
      `Siz ${total} savoldan ${answered} tasiga javob berdingiz. ${total - answered} ta savol javobsiz qoladi.`;
    modal.classList.add('active');
  } else {
    submitTest(false);
  }
}

function closeConfirm() {
  document.getElementById('confirmModal').classList.remove('active');
}

function submitTest(timeout) {
  clearInterval(timerInterval);
  saveCurrentAnswer();

  // Calculate score
  let earnedPoints = 0;
  let totalPoints = 0;
  const questionResults = [];

  currentTest.questions.forEach(q => {
    totalPoints += q.points || 1;
    const userAnswer = answers[q.id];
    let correct = false;

    if (q.type === 'closed') {
      correct = userAnswer !== undefined && parseInt(userAnswer) === parseInt(q.correctAnswer);
      if (correct) earnedPoints += q.points || 1;
    } else {
      // Open questions: teacher reviews, no auto-grade
      earnedPoints += 0;
    }

    questionResults.push({
      questionId: q.id,
      question: q.question,
      type: q.type,
      userAnswer: userAnswer !== undefined ? userAnswer : null,
      correctAnswer: q.correctAnswer,
      options: q.options || [],
      isCorrect: correct,
      points: q.points || 1
    });
  });

  // Score = closed-question points / (total - open question points) * 100
  const autoPoints = currentTest.questions
    .filter(q => q.type === 'closed')
    .reduce((s, q) => s + (q.points || 1), 0);

  const score = autoPoints > 0 ? Math.round((earnedPoints / autoPoints) * 100) : 0;
  const passed = score >= (currentTest.passingScore || 60);
  const timeTaken = Math.round((new Date() - startTime) / 1000);

  const result = {
    id: Storage.generateId(),
    testId: currentTest.id,
    testTitle: currentTest.title,
    studentName: studentName,
    score: score,
    passed: passed,
    earnedPoints: earnedPoints,
    totalPoints: autoPoints,
    timeTaken: timeTaken,
    timeout: timeout,
    questionResults: questionResults,
    completedAt: new Date().toISOString()
  };

  Storage.saveResult(result);
  Storage.setLastResult(result);

  window.location.href = 'results.html';
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
