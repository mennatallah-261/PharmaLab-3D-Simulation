// Pure validation helpers shared by API routes and unit tests.
function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function validateRegistration({ name, email, password }) {
  if (!isNonEmptyString(name)) return 'Name is required.';
  if (!isNonEmptyString(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'A valid email is required.';
  if (!isNonEmptyString(password)) return 'Password is required.';
  return null;
}

function validateLabTime(seconds) {
  const value = Number(seconds);
  if (!Number.isFinite(value) || !Number.isInteger(value) || value < 0) return 'Seconds must be a non-negative integer.';
  return null;
}

function validateQuizResult({ topicId, score, total }) {
  const s = Number(score);
  const t = Number(total);
  if (!isNonEmptyString(topicId)) return 'Topic ID is required.';
  if (!Number.isInteger(s) || !Number.isInteger(t) || t <= 0 || s < 0 || s > t) return 'Score must be an integer between 0 and total, and total must be positive.';
  return null;
}

function validateProfile({ name, year }) {
  if (name !== undefined && !isNonEmptyString(name)) return 'Name cannot be empty.';
  if (year !== undefined && !isNonEmptyString(year)) return 'Academic year cannot be empty.';
  return null;
}

module.exports = { isNonEmptyString, normalizeEmail, validateRegistration, validateLabTime, validateQuizResult, validateProfile };
