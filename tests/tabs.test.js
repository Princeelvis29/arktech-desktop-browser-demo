'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { TabRegistry } = require('../src/tabs');
test('selection and last-tab close are consistent', () => {
  const tabs = new TabRegistry();
  const a = tabs.add(), b = tabs.add(true);
  assert.equal(tabs.active.id, b.id);
  assert.equal(b.private, true);
  assert.equal(tabs.select(a.id), true);
  assert.equal(tabs.close(a.id), true);
  assert.equal(tabs.active.id, b.id);
  tabs.close(b.id);
  assert.equal(tabs.active, null);
});
test('invalid IDs and tab limits do not mutate active state', () => {
  const tabs = new TabRegistry(1);
  const a = tabs.add();
  assert.equal(tabs.add(), null);
  assert.equal(tabs.select(99), false);
  assert.equal(tabs.close(99), false);
  assert.equal(tabs.active.id, a.id);
});
test('snapshot does not expose mutable tab objects', () => {
  const tabs = new TabRegistry();
  const a = tabs.add();
  const state = tabs.snapshot();
  state.tabs[0].title = 'mutated';
  assert.equal(tabs.active.title, a.title);
});
test('reject credential-bearing and unsupported links', () => {
  const { isWebUrl, resolveAddress } = require('../src/nav');
  assert.equal(isWebUrl('https://user:pass@example.invalid'), false);
  assert.throws(() => resolveAddress('https://user:pass@example.invalid'));
  assert.equal(isWebUrl('ftp://example.invalid'), false);
});
