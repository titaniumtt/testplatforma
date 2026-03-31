/**
 * Storage - data management layer using localStorage
 */
const Storage = {
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  },

  /* ===== TESTS ===== */
  getTests() {
    try { return JSON.parse(localStorage.getItem('qp_tests') || '[]'); } catch { return []; }
  },
  saveTests(tests) {
    localStorage.setItem('qp_tests', JSON.stringify(tests));
  },
  getTest(id) {
    return this.getTests().find(t => t.id === id) || null;
  },
  saveTest(test) {
    const tests = this.getTests();
    const idx = tests.findIndex(t => t.id === test.id);
    if (idx >= 0) tests[idx] = test;
    else tests.push(test);
    this.saveTests(tests);
    return test;
  },
  deleteTest(id) {
    this.saveTests(this.getTests().filter(t => t.id !== id));
    this.deleteTestResults(id);
  },

  /* ===== RESULTS ===== */
  getResults() {
    try { return JSON.parse(localStorage.getItem('qp_results') || '[]'); } catch { return []; }
  },
  saveResult(result) {
    const results = this.getResults();
    results.push(result);
    localStorage.setItem('qp_results', JSON.stringify(results));
    return result;
  },
  getTestResults(testId) {
    return this.getResults().filter(r => r.testId === testId);
  },
  deleteTestResults(testId) {
    const results = this.getResults().filter(r => r.testId !== testId);
    localStorage.setItem('qp_results', JSON.stringify(results));
  },

  /* ===== TEACHERS ===== */
  getTeachers() {
    try {
      const data = localStorage.getItem('qp_teachers');
      if (!data) {
        const defaults = [{
          id: 'admin',
          name: 'Administrator',
          login: 'admin',
          password: 'admin123'
        }];
        localStorage.setItem('qp_teachers', JSON.stringify(defaults));
        return defaults;
      }
      return JSON.parse(data);
    } catch { return []; }
  },
  saveTeachers(teachers) {
    localStorage.setItem('qp_teachers', JSON.stringify(teachers));
  },
  authenticate(login, password) {
    return this.getTeachers().find(t => t.login === login && t.password === password) || null;
  },
  getCurrentTeacher() {
    try { return JSON.parse(sessionStorage.getItem('qp_teacher') || 'null'); } catch { return null; }
  },
  setCurrentTeacher(teacher) {
    sessionStorage.setItem('qp_teacher', JSON.stringify(teacher));
  },
  logout() {
    sessionStorage.removeItem('qp_teacher');
  },

  /* ===== SESSION DATA ===== */
  setLastResult(result) {
    sessionStorage.setItem('qp_last_result', JSON.stringify(result));
  },
  getLastResult() {
    try { return JSON.parse(sessionStorage.getItem('qp_last_result') || 'null'); } catch { return null; }
  },

  /* ===== SAMPLE DATA ===== */
  initSampleData() {
    // Ensure default teacher exists
    this.getTeachers();

    if (this.getTests().length > 0) return;

    const t1 = this.generateId();
    const t2 = this.generateId();

    const sampleTests = [
      {
        id: t1,
        title: 'Kiberpedagogika asoslari',
        description: 'Kiberpedagogika fanining asosiy tushunchalari, tamoyillari va metodlari bo\'yicha test',
        timeLimit: 15,
        passingScore: 60,
        active: true,
        questions: [
          {
            id: this.generateId(),
            type: 'closed',
            question: 'Kiberpedagogika nima?',
            options: [
              'Raqamli texnologiyalarni ta\'lim jarayoniga qo\'llash fani',
              'Kompyuter o\'yinlari yaratish fani',
              'Internet tarmoqlarini o\'rganish fani',
              'Dasturlash tillari fani'
            ],
            correctAnswer: 0,
            points: 1
          },
          {
            id: this.generateId(),
            type: 'closed',
            question: 'Raqamli kompetensiya deganda nima tushuniladi?',
            options: [
              'Faqat kompyuterdan foydalana olish',
              'Raqamli texnologiyalarni ishonchli, samarali va tanqidiy qo\'llash ko\'nikmasi',
              'Internet o\'yinlarini o\'ynash qobiliyati',
              'Ijtimoiy tarmoqlarda faol bo\'lish'
            ],
            correctAnswer: 1,
            points: 1
          },
          {
            id: this.generateId(),
            type: 'closed',
            question: 'Blended learning (aralash o\'qitish) bu nima?',
            options: [
              'Faqat onlayn ta\'lim',
              'Faqat an\'anaviy sinf ta\'limi',
              'An\'anaviy va raqamli ta\'limning uyg\'unlashuvi',
              'Masofaviy ta\'lim tizimi'
            ],
            correctAnswer: 2,
            points: 1
          },
          {
            id: this.generateId(),
            type: 'closed',
            question: 'LMS (Learning Management System) nima vazifani bajaradi?',
            options: [
              'Faqat test o\'tkazadi',
              'Ta\'lim jarayonini boshqaradi va kuzatib boradi',
              'Kompyuter dasturlarini o\'rnatadi',
              'Internet tezligini oshiradi'
            ],
            correctAnswer: 1,
            points: 1
          },
          {
            id: this.generateId(),
            type: 'open',
            question: 'Kiberpedagogikaning asosiy maqsadini va vazifalarini qisqacha yozing.',
            correctAnswer: '',
            points: 2
          }
        ],
        createdBy: 'admin',
        createdAt: new Date().toISOString()
      },
      {
        id: t2,
        title: 'Axborot texnologiyalari asoslari',
        description: 'Axborot texnologiyalari va raqamli savodxonlik bo\'yicha bilimlarni tekshirish',
        timeLimit: 20,
        passingScore: 70,
        active: true,
        questions: [
          {
            id: this.generateId(),
            type: 'closed',
            question: 'Internet qachon keng ommaga tarqalgan?',
            options: [
              '1960-yillar',
              '1970-yillar',
              '1990-yillar',
              '2000-yillar'
            ],
            correctAnswer: 2,
            points: 1
          },
          {
            id: this.generateId(),
            type: 'closed',
            question: 'WWW qisqartmasi nimani anglatadi?',
            options: [
              'World Wide Web — jahon keng tarmog\'i',
              'World Wide Window — jahon keng oynasi',
              'Wide Web Window — keng tarmoq oynasi',
              'Web Wide World — keng dunyo tarmog\'i'
            ],
            correctAnswer: 0,
            points: 1
          },
          {
            id: this.generateId(),
            type: 'closed',
            question: 'HTML bu qanday til?',
            options: [
              'Dasturlash tili',
              'Gipermatnli belgilash tili',
              'Ma\'lumotlar bazasi tili',
              'Operatsion tizim'
            ],
            correctAnswer: 1,
            points: 1
          },
          {
            id: this.generateId(),
            type: 'closed',
            question: 'Qaysi format tasvir fayllar uchun ishlatiladi?',
            options: ['MP3', 'DOCX', 'JPEG', 'PDF'],
            correctAnswer: 2,
            points: 1
          },
          {
            id: this.generateId(),
            type: 'closed',
            question: 'CPU nimani anglatadi?',
            options: [
              'Central Processing Unit — markaziy ishlov berish qurilmasi',
              'Computer Personal Unit — shaxsiy kompyuter qurilmasi',
              'Control Program Utility — boshqaruv dasturi',
              'Core Power Unit — yadroviy quvvat bloki'
            ],
            correctAnswer: 0,
            points: 1
          },
          {
            id: this.generateId(),
            type: 'open',
            question: 'Raqamli savodxonlik nima? O\'z so\'zlaringiz bilan qisqacha tushuntiring.',
            correctAnswer: '',
            points: 2
          }
        ],
        createdBy: 'admin',
        createdAt: new Date().toISOString()
      }
    ];

    sampleTests.forEach(t => this.saveTest(t));
  }
};
