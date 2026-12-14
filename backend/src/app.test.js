// Minimal unit test for the application's exported Express instance.
const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('./app');

test('exports an Express application', () => {
  assert.equal(typeof app, 'function');
  assert.equal(typeof app.listen, 'function');
});
