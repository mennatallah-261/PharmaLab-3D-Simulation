const test = require('node:test');
const assert = require('node:assert/strict');
const { isNonEmptyString, normalizeEmail, validateRegistration, validateLabTime, validateQuizResult, validateProfile } = require('../server/validation');

test('UT-01: accepts a non-empty trimmed string', () => { assert.equal(isNonEmptyString(' PharmaLab '), true); });
test('UT-02: rejects empty and whitespace-only strings', () => { assert.equal(isNonEmptyString('   '), false); assert.equal(isNonEmptyString(''), false); });
test('UT-03: normalizes email case and surrounding spaces', () => { assert.equal(normalizeEmail(' Sara@Example.com '), 'sara@example.com'); });
test('UT-04: validates registration fields and email format', () => { assert.equal(validateRegistration({name:'Sara',email:'sara@example.com',password:'123'}), null); assert.notEqual(validateRegistration({name:'  ',email:'bad-email',password:''}), null); });
test('UT-05: rejects negative, fractional and non-numeric lab time', () => { assert.equal(validateLabTime(30), null); assert.notEqual(validateLabTime(-5), null); assert.notEqual(validateLabTime(1.5), null); assert.notEqual(validateLabTime('abc'), null); });
test('UT-06: validates quiz score bounds and profile fields', () => { assert.equal(validateQuizResult({topicId:'topic-1',score:8,total:10}), null); assert.notEqual(validateQuizResult({topicId:'topic-1',score:11,total:10}), null); assert.notEqual(validateProfile({name:'   '}), null); });
