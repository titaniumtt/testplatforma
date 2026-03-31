/**
 * Teacher panel logic
 */

let currentTeacher = null;
let editingTest = null;   // test being edited/created

document.addEventListener('DOMContentLoaded', () => {
  Storage.initSampleData();
  currentTeacher = Storage.getCurrentTeacher();

  const loginSection = document.getElementById('loginSection');
  const panelSection = document.getElementById('panelSection');

  if (currentTeacher) {
    showPanel();
  } else {
    loginSection.style.display = 'flex';
    panelSection.style.display = 'none';
  }
});

/* ===== AUTH ===== */
function login() {
  const login = document.getElementById('loginInput').value.trim();
  const pass = document.getElementById('passInput').value;
  const errEl = document.getElementById('loginError');

  const teacher = Storage.authenticate(login, pass);
  if (!teacher) {
    errEl.textContent = 'Noto\'g\'ri login yoki parol';
    errEl.style.display = 'block';
    return;
  }

  errEl.style.display = 'none';
  Storage.setCurrentTeacher(teacher);
  currentTeacher = teacher;
  showPanel();
}

document.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && document.getElementById('loginSection').style.display !== 'none') {
    login();
  }
});

function logout() {
  Storage.logout();
  window.location.reload();
}

function showPanel() {
  document.getElementById('loginSection').style.display = 'none';
  document.getElementById('panelSection').style.display = 'grid';
  document.getElementById('teacherName').textContent = currentTeacher.name;
  showTab('dashboard');
}

/* ===== NAVIGATION ===== */
function showTab(tab) {
  document.querySelectorAll('.teacher-tab').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.sidebar-nav a').forEach(el => el.classList.remove('active'));

  const tabEl = document.getElementById('tab_' + tab);
  const navEl = document.getElementById('nav_' + tab);
  if (tabEl) tabEl.classList.add('active');
  if (navEl) navEl.classList.add('active');

  // Load tab content
  if (tab === 'dashboard') renderDashboard();
  else if (tab === 'tests') renderTestList();
  else if (tab === 'create') openCreateTest();
  else if (tab === 'results') renderResults();
  else if (tab === 'import') renderImportTab();
  else if (tab === 'settings') renderSettings();
}

/* ===== DASHBOARD ===== */
function renderDashboard() {
  const tests = Storage.getTests();
  const results = Storage.getResults();

  document.getElementById('dashTestCount').textContent = tests.length;
  document.getElementById('dashResultCount').textContent = results.length;
  document.getElementById('dashQCount').textContent =
    tests.reduce((s, t) => s + (t.questions ? t.questions.length : 0), 0);

  const avg = results.length > 0
    ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length)
    : 0;
  document.getElementById('dashAvgScore').textContent = avg + '%';

  // Recent results
  const recent = [...results].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)).slice(0, 5);
  const el = document.getElementById('recentResults');
  if (recent.length === 0) {
    el.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);padding:24px">Natijalar yo'q</td></tr>`;
    return;
  }
  el.innerHTML = recent.map(r => `
    <tr>
      <td><strong>${escHtml(r.studentName)}</strong></td>
      <td>${escHtml(r.testTitle)}</td>
      <td><strong style="color:${r.score >= 80 ? 'var(--success)' : r.score >= 60 ? 'var(--primary)' : 'var(--error)'}">${r.score}%</strong></td>
      <td>${r.passed ? '<span class="badge badge-success">✓ O\'tdi</span>' : '<span class="badge badge-error">✗ O\'tmadi</span>'}</td>
      <td style="color:var(--text-secondary);font-size:12px">${formatDate(r.completedAt)}</td>
    </tr>
  `).join('');
}

/* ===== TEST LIST ===== */
function renderTestList() {
  const tests = Storage.getTests();
  const tbody = document.getElementById('testListBody');

  if (tests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--text-secondary)">
      Testlar yo'q. <a href="#" onclick="showTab('create');return false">Yangi test yarating</a>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = tests.map(t => {
    const results = Storage.getTestResults(t.id);
    return `
      <tr>
        <td><strong>${escHtml(t.title)}</strong></td>
        <td>${t.questions ? t.questions.length : 0}</td>
        <td>${t.timeLimit || '—'} min</td>
        <td>${results.length}</td>
        <td>${t.active !== false
          ? '<span class="badge badge-success">Faol</span>'
          : '<span class="badge badge-error">Nofaol</span>'}</td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="editTest('${t.id}')">✏️ Tahrir</button>
          <button class="btn btn-sm btn-ghost" onclick="toggleTest('${t.id}')">${t.active !== false ? '⏸' : '▶'}</button>
          <button class="btn btn-sm btn-danger" onclick="deleteTest('${t.id}')">🗑</button>
          <button class="btn btn-sm btn-dark" onclick="exportTest('${t.id}')">⬇</button>
        </td>
      </tr>
    `;
  }).join('');
}

function toggleTest(id) {
  const test = Storage.getTest(id);
  if (!test) return;
  test.active = test.active === false ? true : false;
  Storage.saveTest(test);
  renderTestList();
}

function deleteTest(id) {
  if (!confirm('Testni o\'chirmoqchimisiz? Bu amalni qaytarib bo\'lmaydi.')) return;
  Storage.deleteTest(id);
  renderTestList();
}

function exportTest(id) {
  const test = Storage.getTest(id);
  if (!test) return;
  const exportData = {
    title: test.title,
    description: test.description,
    timeLimit: test.timeLimit,
    passingScore: test.passingScore,
    questions: test.questions.map(q => ({
      type: q.type,
      question: q.question,
      options: q.options || [],
      correctAnswer: q.correctAnswer,
      points: q.points || 1
    }))
  };
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `test_${test.title.replace(/\s+/g, '_').slice(0, 30)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ===== CREATE / EDIT TEST ===== */
function openCreateTest(testId) {
  editingTest = testId ? Storage.getTest(testId) : null;

  showTab('create');

  if (editingTest) {
    document.getElementById('createTabTitle').textContent = 'Testni tahrirlash';
    document.getElementById('testTitleInput').value = editingTest.title;
    document.getElementById('testDescInput').value = editingTest.description || '';
    document.getElementById('testTimeLimitInput').value = editingTest.timeLimit || 20;
    document.getElementById('testPassScoreInput').value = editingTest.passingScore || 60;
    renderQuestionsBuilder(editingTest.questions || []);
  } else {
    document.getElementById('createTabTitle').textContent = 'Yangi test yaratish';
    document.getElementById('testTitleInput').value = '';
    document.getElementById('testDescInput').value = '';
    document.getElementById('testTimeLimitInput').value = 20;
    document.getElementById('testPassScoreInput').value = 60;
    renderQuestionsBuilder([]);
    addQuestion(); // add first question automatically
  }
}

function editTest(id) {
  openCreateTest(id);
}

function renderQuestionsBuilder(questions) {
  const container = document.getElementById('questionsContainer');
  container.innerHTML = '';
  questions.forEach((q, i) => addQuestionToDOM(q, i));
}

let qCounter = 0;

function addQuestion() {
  const newQ = {
    id: Storage.generateId(),
    type: 'closed',
    question: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    points: 1
  };
  const questions = getQuestionsFromDOM();
  addQuestionToDOM(newQ, questions.length);
}

function addQuestionToDOM(q, idx) {
  const id = 'qb_' + (qCounter++);
  const container = document.getElementById('questionsContainer');
  const div = document.createElement('div');
  div.className = 'question-builder';
  div.dataset.qid = q.id;
  div.id = id;

  div.innerHTML = buildQuestionBuilderHTML(q, idx, id);
  container.appendChild(div);

  // Set up type toggle listener
  div.querySelector('.q-type-select').addEventListener('change', function () {
    const qData = getQuestionFromDOMById(id);
    qData.type = this.value;
    if (qData.type === 'open') {
      qData.options = [];
      qData.correctAnswer = '';
    } else {
      qData.options = ['', '', '', ''];
      qData.correctAnswer = 0;
    }
    div.innerHTML = buildQuestionBuilderHTML(qData, idx, id);
    div.querySelector('.q-type-select').addEventListener('change', function () {
      div.innerHTML = buildQuestionBuilderHTML({ ...qData, type: this.value }, idx, id);
    });
  });
}

function buildQuestionBuilderHTML(q, idx, domId) {
  const isOpen = q.type === 'open';

  let optionsHTML = '';
  if (!isOpen) {
    optionsHTML = `
      <div class="options-container" id="${domId}_opts">
        ${(q.options || ['', '', '', '']).map((opt, i) => buildOptionHTML(q, i, opt, domId)).join('')}
      </div>
      <button type="button" class="add-option-btn" onclick="addOption('${domId}')">＋ Variant qo'shish</button>
    `;
  }

  return `
    <div class="question-builder-header">
      <span class="q-num-label">Savol ${idx + 1}</span>
      <div style="display:flex;gap:8px;align-items:center">
        <select class="form-control q-type-select" style="width:auto;padding:6px 28px 6px 10px" data-domid="${domId}">
          <option value="closed" ${!isOpen ? 'selected' : ''}>📋 Yopiq (variantlar)</option>
          <option value="open" ${isOpen ? 'selected' : ''}>✍️ Ochiq (matn kiritish)</option>
        </select>
        <label style="font-size:13px;display:flex;align-items:center;gap:4px">
          Ball:
          <input type="number" class="form-control q-points" value="${q.points || 1}" min="1" max="10" style="width:64px;padding:6px 8px">
        </label>
        <button type="button" class="btn btn-sm btn-danger" onclick="removeQuestion('${domId}')">✕</button>
      </div>
    </div>
    <div class="form-group">
      <textarea class="form-control q-text" rows="2" placeholder="Savol matnini kiriting...">${escHtml(q.question || '')}</textarea>
    </div>
    ${optionsHTML}
  `;
}

function buildOptionHTML(q, i, val, domId) {
  const letter = String.fromCharCode(65 + i);
  const isCorrect = parseInt(q.correctAnswer) === i;
  return `
    <div class="option-builder" data-opt-idx="${i}">
      <span style="font-weight:700;color:var(--text-secondary);width:20px;text-align:center">${letter}</span>
      <input type="text" class="form-control opt-input" placeholder="Variant ${letter}" value="${escHtml(val)}">
      <button type="button" class="correct-toggle ${isCorrect ? 'selected' : ''}" title="To'g'ri javob" onclick="toggleCorrect(this, '${domId}')">✓</button>
      <button type="button" class="btn btn-sm btn-ghost" style="padding:6px 10px" onclick="removeOption(this)">✕</button>
    </div>
  `;
}

function addOption(domId) {
  const container = document.getElementById(domId + '_opts');
  if (!container) return;
  const opts = container.querySelectorAll('.option-builder');
  const i = opts.length;
  const letter = String.fromCharCode(65 + i);
  const div = document.createElement('div');
  div.className = 'option-builder';
  div.dataset.optIdx = i;
  div.innerHTML = `
    <span style="font-weight:700;color:var(--text-secondary);width:20px;text-align:center">${letter}</span>
    <input type="text" class="form-control opt-input" placeholder="Variant ${letter}">
    <button type="button" class="correct-toggle" title="To'g'ri javob" onclick="toggleCorrect(this, '${domId}')">✓</button>
    <button type="button" class="btn btn-sm btn-ghost" style="padding:6px 10px" onclick="removeOption(this)">✕</button>
  `;
  container.appendChild(div);
}

function removeOption(btn) {
  const row = btn.closest('.option-builder');
  row.remove();
}

function toggleCorrect(btn, domId) {
  const container = document.getElementById(domId + '_opts');
  if (container) {
    container.querySelectorAll('.correct-toggle').forEach(b => b.classList.remove('selected'));
  }
  btn.classList.add('selected');
}

function removeQuestion(domId) {
  const el = document.getElementById(domId);
  if (el) el.remove();
  renumberQuestions();
}

function renumberQuestions() {
  document.querySelectorAll('.question-builder').forEach((div, i) => {
    const label = div.querySelector('.q-num-label');
    if (label) label.textContent = `Savol ${i + 1}`;
  });
}

function getQuestionFromDOMById(domId) {
  const div = document.getElementById(domId);
  if (!div) return null;
  return extractQuestion(div);
}

function extractQuestion(div) {
  const qId = div.dataset.qid;
  const typeSelect = div.querySelector('.q-type-select');
  const type = typeSelect ? typeSelect.value : 'closed';
  const questionText = div.querySelector('.q-text') ? div.querySelector('.q-text').value.trim() : '';
  const pointsEl = div.querySelector('.q-points');
  const points = pointsEl ? parseInt(pointsEl.value) || 1 : 1;

  let options = [];
  let correctAnswer = 0;

  if (type === 'closed') {
    const opts = div.querySelectorAll('.option-builder');
    opts.forEach((optDiv, i) => {
      const input = optDiv.querySelector('.opt-input');
      const toggle = optDiv.querySelector('.correct-toggle');
      options.push(input ? input.value.trim() : '');
      if (toggle && toggle.classList.contains('selected')) correctAnswer = i;
    });
  }

  return { id: qId, type, question: questionText, options, correctAnswer, points };
}

function getQuestionsFromDOM() {
  const questions = [];
  document.querySelectorAll('.question-builder').forEach(div => {
    questions.push(extractQuestion(div));
  });
  return questions;
}

function saveTest() {
  const title = document.getElementById('testTitleInput').value.trim();
  const description = document.getElementById('testDescInput').value.trim();
  const timeLimit = parseInt(document.getElementById('testTimeLimitInput').value) || 20;
  const passingScore = parseInt(document.getElementById('testPassScoreInput').value) || 60;

  if (!title) {
    alert('Test nomini kiriting!');
    document.getElementById('testTitleInput').focus();
    return;
  }

  const questions = getQuestionsFromDOM();
  if (questions.length === 0) {
    alert('Kamida bitta savol qo\'shing!');
    return;
  }

  // Validate questions
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (!q.question) {
      alert(`Savol ${i + 1} matni bo'sh!`);
      return;
    }
    if (q.type === 'closed') {
      const nonEmpty = q.options.filter(o => o.trim());
      if (nonEmpty.length < 2) {
        alert(`Savol ${i + 1}: kamida 2 ta variant kiriting!`);
        return;
      }
    }
  }

  const test = {
    id: editingTest ? editingTest.id : Storage.generateId(),
    title,
    description,
    timeLimit,
    passingScore,
    active: true,
    questions,
    createdBy: currentTeacher.id,
    createdAt: editingTest ? editingTest.createdAt : new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  Storage.saveTest(test);
  editingTest = null;

  showAlert('createAlert', 'success', `✅ Test muvaffaqiyatli saqlandi! (${questions.length} ta savol)`);

  setTimeout(() => { showTab('tests'); }, 1500);
}

function cancelEdit() {
  editingTest = null;
  showTab('tests');
}

/* ===== RESULTS TAB ===== */
function renderResults() {
  const tests = Storage.getTests();
  const filterEl = document.getElementById('resultTestFilter');

  // Build filter options
  filterEl.innerHTML = '<option value="">Barcha testlar</option>' +
    tests.map(t => `<option value="${t.id}">${escHtml(t.title)}</option>`).join('');

  filterEl.onchange = () => loadFilteredResults();
  loadFilteredResults();
}

function loadFilteredResults() {
  const testId = document.getElementById('resultTestFilter').value;
  const allResults = testId ? Storage.getTestResults(testId) : Storage.getResults();
  const sorted = [...allResults].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

  const tbody = document.getElementById('resultsTbody');

  if (sorted.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--text-secondary)">Natijalar yo'q</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted.map(r => `
    <tr>
      <td><strong>${escHtml(r.studentName)}</strong></td>
      <td>${escHtml(r.testTitle)}</td>
      <td>
        <strong style="color:${r.score >= 80 ? 'var(--success)' : r.score >= 60 ? 'var(--primary)' : 'var(--error)'};font-size:16px">
          ${r.score}%
        </strong>
      </td>
      <td>${r.passed ? '<span class="badge badge-success">✓ O\'tdi</span>' : '<span class="badge badge-error">✗ O\'tmadi</span>'}</td>
      <td style="font-size:12px">${formatTime(r.timeTaken)}</td>
      <td style="font-size:12px;color:var(--text-secondary)">${formatDate(r.completedAt)}</td>
    </tr>
  `).join('');
}

/* ===== IMPORT TAB ===== */
function renderImportTab() {
  // content is static HTML, just show help
}

function handleImportFile(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      importTestData(data);
    } catch {
      showAlert('importAlert', 'error', '❌ Fayl formati noto\'g\'ri. JSON formatida bo\'lishi kerak.');
    }
  };
  reader.readAsText(file);
}

function importFromText() {
  const text = document.getElementById('importTextarea').value.trim();
  if (!text) { showAlert('importAlert', 'error', '❌ JSON matnini kiriting.'); return; }
  try {
    importTestData(JSON.parse(text));
  } catch {
    showAlert('importAlert', 'error', '❌ JSON formati noto\'g\'ri. Tekshirib ko\'ring.');
  }
}

function importTestData(data) {
  if (!data.title || !Array.isArray(data.questions)) {
    showAlert('importAlert', 'error', '❌ Noto\'g\'ri format. title va questions maydonlari bo\'lishi kerak.');
    return;
  }

  const test = {
    id: Storage.generateId(),
    title: data.title,
    description: data.description || '',
    timeLimit: data.timeLimit || 20,
    passingScore: data.passingScore || 60,
    active: true,
    questions: data.questions.map(q => ({
      id: Storage.generateId(),
      type: q.type || 'closed',
      question: q.question || '',
      options: q.options || [],
      correctAnswer: q.correctAnswer !== undefined ? q.correctAnswer : 0,
      points: q.points || 1
    })),
    createdBy: currentTeacher.id,
    createdAt: new Date().toISOString()
  };

  Storage.saveTest(test);
  showAlert('importAlert', 'success', `✅ Test muvaffaqiyatli import qilindi: "${test.title}" (${test.questions.length} ta savol)`);
  document.getElementById('importTextarea').value = '';
}

/* ===== SETTINGS ===== */
function renderSettings() {
  const teachers = Storage.getTeachers();
  const el = document.getElementById('teachersList');
  el.innerHTML = teachers.map(t => `
    <tr>
      <td>${escHtml(t.name)}</td>
      <td><code>${escHtml(t.login)}</code></td>
      <td>••••••</td>
      <td>
        ${t.id !== 'admin' ? `<button class="btn btn-sm btn-danger" onclick="deleteTeacher('${t.id}')">🗑 O'chirish</button>` : '<span style="color:var(--text-secondary);font-size:12px">Asosiy admin</span>'}
      </td>
    </tr>
  `).join('');
}

function addTeacher() {
  const name = document.getElementById('newTeacherName').value.trim();
  const login = document.getElementById('newTeacherLogin').value.trim();
  const pass = document.getElementById('newTeacherPass').value;

  if (!name || !login || !pass) {
    showAlert('settingsAlert', 'error', '❌ Barcha maydonlarni to\'ldiring.');
    return;
  }

  const teachers = Storage.getTeachers();
  if (teachers.find(t => t.login === login)) {
    showAlert('settingsAlert', 'error', '❌ Bu login allaqachon mavjud.');
    return;
  }

  teachers.push({ id: Storage.generateId(), name, login, password: pass });
  Storage.saveTeachers(teachers);

  document.getElementById('newTeacherName').value = '';
  document.getElementById('newTeacherLogin').value = '';
  document.getElementById('newTeacherPass').value = '';
  showAlert('settingsAlert', 'success', `✅ ${name} qo'shildi.`);
  renderSettings();
}

function deleteTeacher(id) {
  if (!confirm('O\'qituvchini o\'chirmoqchimisiz?')) return;
  const teachers = Storage.getTeachers().filter(t => t.id !== id);
  Storage.saveTeachers(teachers);
  renderSettings();
}

/* ===== HELPERS ===== */
function showAlert(containerId, type, msg) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.className = `alert alert-${type}`;
  el.textContent = msg;
  el.style.display = 'flex';
  setTimeout(() => { el.style.display = 'none'; }, 5000);
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' })
    + ' ' + d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
}

function formatTime(secs) {
  if (!secs) return '—';
  const m = Math.floor(secs / 60), s = secs % 60;
  return `${m}m ${s}s`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
