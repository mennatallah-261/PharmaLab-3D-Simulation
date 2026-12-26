// Unified Persistence Layer: Uses Node/Express REST API with automatic localStorage fallback

const LOCAL_KEY = 'pharmalab_local_db_v1';

function getLocalDB() {
  const raw = localStorage.getItem(LOCAL_KEY);
  if (raw) return JSON.parse(raw);
  const initial = {
    users: [
      {
        id: 'STU-2026-1042',
        name: 'Sara Al-Mansoor',
        email: 'sara.pharm@university.edu',
        password: 'demo',
        year: '3rd Year Pharmacy',
        isDemo: true,
        createdAt: new Date().toISOString()
      }
    ],
    attempts: [],
    quizResults: {},
    labTimeSeconds: {}
  };
  localStorage.setItem(LOCAL_KEY, JSON.stringify(initial));
  return initial;
}

function saveLocalDB(db) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(db));
}

export class StorageService {
  constructor() {
    this.backendAvailable = false;
    this.currentUser = null;
    this.state = {
      user: null,
      attempts: [],
      quizResults: {},
      labTimeSeconds: 0
    };
  }

  async init() {
    try {
      const res = await fetch('/api/health');
      if (res.ok) this.backendAvailable = true;
    } catch (_) {
      this.backendAvailable = false;
    }
    const savedUserId = sessionStorage.getItem('pharmalab_active_user');
    if (savedUserId) {
      await this.loadStudentState(savedUserId);
    }
    return this.backendAvailable;
  }

  async login(email, password) {
    if (this.backendAvailable) {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      sessionStorage.setItem('pharmalab_active_user', data.user.id);
      await this.loadStudentState(data.user.id);
      return this.state.user;
    } else {
      const db = getLocalDB();
      const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      if (!user) throw new Error('Invalid email or password.');
      sessionStorage.setItem('pharmalab_active_user', user.id);
      await this.loadStudentState(user.id);
      return this.state.user;
    }
  }

  async register({ name, studentId, email, password, year }) {
    if (this.backendAvailable) {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, studentId, email, password, year })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      sessionStorage.setItem('pharmalab_active_user', data.user.id);
      await this.loadStudentState(data.user.id);
      return this.state.user;
    } else {
      const db = getLocalDB();
      if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('An account with this email already exists.');
      }
      const newUser = {
        id: studentId && studentId.trim() ? studentId.trim() : 'STU-' + Math.floor(100000 + Math.random() * 900000),
        name: name.trim(),
        email: email.trim(),
        password,
        year: year || '3rd Year Pharmacy',
        isDemo: false,
        createdAt: new Date().toISOString()
      };
      db.users.push(newUser);
      saveLocalDB(db);
      sessionStorage.setItem('pharmalab_active_user', newUser.id);
      await this.loadStudentState(newUser.id);
      return this.state.user;
    }
  }

  logout() {
    sessionStorage.removeItem('pharmalab_active_user');
    this.currentUser = null;
    this.state = { user: null, attempts: [], quizResults: {}, labTimeSeconds: 0 };
  }

  async loadStudentState(userId) {
    if (this.backendAvailable) {
      const res = await fetch(`/api/student/${encodeURIComponent(userId)}/state`);
      if (res.ok) {
        this.state = await res.json();
        this.currentUser = this.state.user;
        return this.state;
      }
    }
    const db = getLocalDB();
    const user = db.users.find(u => u.id === userId);
    if (user) {
      const { password: _, ...safeUser } = user;
      this.state = {
        user: safeUser,
        attempts: db.attempts.filter(a => a.userId === userId),
        quizResults: db.quizResults[userId] || {},
        labTimeSeconds: db.labTimeSeconds[userId] || 0
      };
      this.currentUser = safeUser;
    }
    return this.state;
  }

  async saveAttempt(attemptData) {
    if (!this.currentUser) return;
    const userId = this.currentUser.id;
    const record = { ...attemptData, userId, id: 'ATT-' + Date.now() };
    if (this.backendAvailable) {
      const res = await fetch(`/api/student/${encodeURIComponent(userId)}/attempts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
      const data = await res.json();
      this.state.attempts.push(data.attempt);
      return data.attempt;
    } else {
      const db = getLocalDB();
      db.attempts.push(record);
      saveLocalDB(db);
      this.state.attempts.push(record);
      return record;
    }
  }

  async saveQuizResult(topicId, score, total) {
    if (!this.currentUser) return;
    const userId = this.currentUser.id;
    if (this.backendAvailable) {
      const res = await fetch(`/api/student/${encodeURIComponent(userId)}/quizzes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId, score, total })
      });
      const data = await res.json();
      this.state.quizResults = data.quizResults;
    } else {
      const db = getLocalDB();
      if (!db.quizResults[userId]) db.quizResults[userId] = {};
      db.quizResults[userId][topicId] = { score, total, date: new Date().toISOString() };
      saveLocalDB(db);
      this.state.quizResults = db.quizResults[userId];
    }
  }

  async addLabTime(seconds) {
    if (!this.currentUser || seconds <= 0) return;
    const userId = this.currentUser.id;
    if (this.backendAvailable) {
      const res = await fetch(`/api/student/${encodeURIComponent(userId)}/lab-time`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seconds })
      });
      const data = await res.json();
      this.state.labTimeSeconds = data.labTimeSeconds;
    } else {
      const db = getLocalDB();
      db.labTimeSeconds[userId] = (db.labTimeSeconds[userId] || 0) + seconds;
      saveLocalDB(db);
      this.state.labTimeSeconds = db.labTimeSeconds[userId];
    }
  }

  async updateProfile(name, year) {
    if (!this.currentUser) return;
    const userId = this.currentUser.id;
    if (this.backendAvailable) {
      const res = await fetch(`/api/student/${encodeURIComponent(userId)}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, year })
      });
      const data = await res.json();
      this.state.user = data.user;
      this.currentUser = data.user;
    } else {
      const db = getLocalDB();
      const u = db.users.find(x => x.id === userId);
      if (u) { u.name = name; u.year = year; saveLocalDB(db); }
      this.state.user.name = name;
      this.state.user.year = year;
    }
  }

  async resetProgress() {
    if (!this.currentUser) return;
    const userId = this.currentUser.id;
    if (this.backendAvailable) {
      await fetch(`/api/student/${encodeURIComponent(userId)}/progress`, { method: 'DELETE' });
    } else {
      const db = getLocalDB();
      db.attempts = db.attempts.filter(a => a.userId !== userId);
      db.quizResults[userId] = {};
      db.labTimeSeconds[userId] = 0;
      saveLocalDB(db);
    }
    this.state.attempts = [];
    this.state.quizResults = {};
    this.state.labTimeSeconds = 0;
  }
}
