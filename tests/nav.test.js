'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { HOME_URL, resolveAddress, isWebUrl } = require('../src/nav');
test('home and search', () => {
  assert.equal(resolveAddress(''), HOME_URL);
  assert.equal(resolveAddress('arktech-home'), HOME_URL);
  assert.equal(resolveAddress('artech-home'), HOME_URL);
  assert.equal(resolveAddress('fresh football scores'), 'https://www.google.com/search?q=fresh%20football%20scores');
  assert.equal(resolveAddress('ARKTECH'), 'https://www.google.com/search?q=ARKTECH');
});
test('website navigation', () => {
  assert.equal(resolveAddress('arktechsolution.top'), 'https://arktechsolution.top/');
  assert.equal(resolveAddress('https://example.com/page'), 'https://example.com/page');
  assert.equal(resolveAddress('http://localhost:8000'), 'http://localhost:8000/');
});
test('reject privileged or local URLs', () => {
  for (const input of ['file:///C:/Windows', 'javascript:alert(1)', 'data:text/html,Hi', 'about:blank', 'chrome://flags', 'mailto:test@example.com']) {
    assert.throws(() => resolveAddress(input));
    assert.equal(isWebUrl(input), false);
  }
});
test('reject malformed or gigantic input', () => {
  assert.throws(() => resolveAddress('x'.repeat(3000)));
  assert.equal(isWebUrl('http://'), false);
  assert.equal(isWebUrl('https://example.com'), true);
});
