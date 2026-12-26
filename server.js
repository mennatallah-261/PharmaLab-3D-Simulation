const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.PHARMALAB_DB_PATH || path.join(__dirname, '..', 'data', 'pharmalab_db.json');
const { validateRegistration, normalizeEmail, validateLabTime, validateQuizResult, validateProfile } = require('./validation');

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

function ensureDB() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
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
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readDB() {
  ensureDB();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// AI assistant routes
try { require('../ai/assistant').mount(app); } catch (e) { console.error('AI disabled:', e.message); }

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', storage: 'json-sqlite-ready', timestamp: new Date().toISOString() });
});

// Login / Register
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase() && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid email or password.' });
  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser });
});

app.post('/api/auth/register', (req, res) => {
  const { name, studentId, email, password, year } = req.body;
  const validationError = validateRegistration({ name, email, password });
  if (validationError) return res.status(400).json({ error: validationError });
  const db = readDB();
  if (db.users.some(u => normalizeEmail(u.email) === normalizeEmail(email))) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const newUser = {
    id: studentId && studentId.trim() ? studentId.trim() : 'STU-' + Math.floor(100000 + Math.random() * 900000),
    name: name.trim(),
    email: email.trim(),
    password,
    year: year || '2nd Year Pharmacy',
    isDemo: false,
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  writeDB(db);
  const { password: _, ...safeUser } = newUser;
  res.json({ user: safeUser });
});

// Get full student state
app.get('/api/student/:userId/state', (req, res) => {
  const { userId } = req.params;
  const db = readDB();
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'Student not found' });
  const attempts = db.attempts.filter(a => a.userId === userId);
  const quizResults = db.quizResults[userId] || {};
  const labTimeSeconds = db.labTimeSeconds[userId] || 0;
  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser, attempts, quizResults, labTimeSeconds });
});

// Save experiment attempt
app.post('/api/student/:userId/attempts', (req, res) => {
  const { userId } = req.params;
  const attempt = { ...req.body, userId, id: 'ATT-' + Date.now() };
  const db = readDB();
  db.attempts.push(attempt);
  writeDB(db);
  res.json({ attempt });
});

// Save quiz result
app.post('/api/student/:userId/quizzes', (req, res) => {
  const { userId } = req.params;
  const { topicId, score, total } = req.body;
  const validationError = validateQuizResult({ topicId, score, total });
  if (validationError) return res.status(400).json({ error: validationError });
  const db = readDB();
  if (!db.quizResults[userId]) db.quizResults[userId] = {};
  db.quizResults[userId][topicId] = { score, total, date: new Date().toISOString() };
  writeDB(db);
  res.json({ quizResults: db.quizResults[userId] });
});

// Add lab time
app.post('/api/student/:userId/lab-time', (req, res) => {
  const { userId } = req.params;
  const { seconds } = req.body;
  const validationError = validateLabTime(seconds);
  if (validationError) return res.status(400).json({ error: validationError });
  const db = readDB();
  db.labTimeSeconds[userId] = (db.labTimeSeconds[userId] || 0) + (Number(seconds) || 0);
  writeDB(db);
  res.json({ labTimeSeconds: db.labTimeSeconds[userId] });
});

// Update profile
app.put('/api/student/:userId/profile', (req, res) => {
  const { userId } = req.params;
  const { name, year } = req.body;
  const validationError = validateProfile({ name, year });
  if (validationError) return res.status(400).json({ error: validationError });
  const db = readDB();
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'Student not found' });
  if (name) user.name = name;
  if (year) user.year = year;
  writeDB(db);
  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser });
});

// Reset student progress
app.delete('/api/student/:userId/progress', (req, res) => {
  const { userId } = req.params;
  const db = readDB();
  db.attempts = db.attempts.filter(a => a.userId !== userId);
  db.quizResults[userId] = {};
  db.labTimeSeconds[userId] = 0;
  writeDB(db);
  res.json({ status: 'reset' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, () => {
  ensureDB();
  console.log(`PharmaLab Server running at http://localhost:${PORT}`);
});
