/**
 * Home page logic — lists available tests
 */
document.addEventListener('DOMContentLoaded', () => {
  Storage.initSampleData();
  renderTests();
  updateStats();

  document.getElementById('searchInput').addEventListener('input', renderTests);
});

function renderTests() {
  const query = (document.getElementById('searchInput').value || '').toLowerCase().trim();
  const tests = Storage.getTests().filter(t => t.active !== false);
  const filtered = query
    ? tests.filter(t => t.title.toLowerCase().includes(query) || (t.description || '').toLowerCase().includes(query))
    : tests;

  const grid = document.getElementById('testsGrid');
  const empty = document.getElementById('emptyState');

  if (filtered.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  grid.innerHTML = filtered.map(test => {
    const qCount = test.questions ? test.questions.length : 0;
    const results = Storage.getTestResults(test.id);
    const closed = test.questions ? test.questions.filter(q => q.type === 'closed').length : 0;
    const open = qCount - closed;

    return `
      <div class="test-card fade-in">
        <div class="test-card-header">
          <h3>${escHtml(test.title)}</h3>
          <p>${escHtml(test.description || '')}</p>
        </div>
        <div class="test-card-body">
          <div class="test-meta">
            <span class="meta-item">
              <span class="meta-icon">❓</span>
              ${qCount} savol
            </span>
            <span class="meta-item">
              <span class="meta-icon">⏱</span>
              ${test.timeLimit || '—'} daqiqa
            </span>
            <span class="meta-item">
              <span class="meta-icon">✅</span>
              ${test.passingScore || 60}% o'tish
            </span>
          </div>
          <div style="margin-top:12px;display:flex;gap:6px;flex-wrap:wrap;">
            ${closed > 0 ? `<span class="badge badge-info">📋 ${closed} yopiq</span>` : ''}
            ${open > 0 ? `<span class="badge badge-warning">✍️ ${open} ochiq</span>` : ''}
            ${results.length > 0 ? `<span class="badge badge-success">👥 ${results.length} urinish</span>` : ''}
          </div>
        </div>
        <div class="test-card-footer">
          <button class="btn btn-primary btn-block" onclick="startTest('${test.id}')">
            ▶ Testni boshlash
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function updateStats() {
  const tests = Storage.getTests().filter(t => t.active !== false);
  const allResults = Storage.getResults();

  const el = id => document.getElementById(id);
  if (el('statTests')) el('statTests').textContent = tests.length;
  if (el('statAttempts')) el('statAttempts').textContent = allResults.length;
  if (el('statQuestions')) {
    const total = tests.reduce((sum, t) => sum + (t.questions ? t.questions.length : 0), 0);
    el('statQuestions').textContent = total;
  }
}

function startTest(testId) {
  window.location.href = `test.html?id=${testId}`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
