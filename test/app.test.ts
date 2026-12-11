import { test } from 'node:test';
import assert from 'node:assert/strict';
import { App } from '../src/app';

const run = (app: App, cmd: string) => app.execute(cmd).join('\n');

test('full example session from the problem statement', () => {
  const a = new App();
  assert.equal(run(a, 'login admin'), 'Hello, admin!\nYou have access to library management.');
  assert.equal(run(a, 'list'), 'No books are registered');
  run(a, 'add "The Great Gatsby"'); run(a, 'add "1984"'); run(a, 'logout');

  run(a, 'login Alice');
  assert.equal(run(a, 'borrow "1984"'), 'You borrowed "1984".');
  assert.equal(run(a, 'list'), '1. The Great Gatsby (available)\n2. 1984 (borrowed)');
  run(a, 'logout');

  run(a, 'login Bob');
  assert.equal(run(a, 'borrow "1985"'), 'Sorry, "1985" is not registered.');
  assert.equal(run(a, 'borrow "1984"'), 'Sorry, "1984" is currently not available.');
  assert.equal(run(a, 'waitlist "1984"'), 'You are added to the wait list of "1984", your position is 1.');
  run(a, 'borrow "The Great Gatsby"');
  assert.equal(run(a, 'status'),
    'Your borrowed books:\n1. The Great Gatsby\nYour wait lists:\n1. 1984 - position 1');
  run(a, 'logout');

  run(a, 'login Carol');
  assert.equal(run(a, 'waitlist "1984"'), 'You are added to the wait list of "1984", your position is 2.');
  run(a, 'logout');

  run(a, 'login Alice');
  assert.equal(run(a, 'return "1984"'), 'You returned "1984".');
  assert.equal(run(a, 'list'), '1. The Great Gatsby (borrowed)\n2. 1984 (borrowed)');
  run(a, 'logout');

  assert.equal(run(a, 'login Bob'),
    'Hello, Bob!\nYou got the book "1984" from your waitlist\nYour borrowed books:\n1. The Great Gatsby\n2. 1984');
  run(a, 'logout');

  assert.equal(run(a, 'login Carol'),
    'Hello, Carol!\nYou don\'t have any books borrowed yet.\nYour wait lists:\n1. 1984 - position 1');
  assert.equal(run(a, 'return "The Great Gatsby"'), 'Sorry, you didn\'t borrow "The Great Gatsby"');
});

test('commands require login; add requires admin', () => {
  const a = new App();
  assert.match(run(a, 'list'), /Please login first/);
  run(a, 'login Alice');
  assert.equal(run(a, 'add "X"'), 'Sorry, only admin can add books.');
  assert.match(run(a, 'login Bob'), /Already logged in as Alice/);
});

test('input edge cases', () => {
  const a = new App();
  run(a, 'login admin');
  assert.equal(run(a, 'add'), 'Usage: add [name]');
  assert.match(run(a, 'add "Dune'), /Unbalanced quotes/);
  run(a, 'add Dune');
  assert.match(run(a, 'add "dune"'), /already exists/);
  assert.match(run(a, 'frobnicate'), /Unknown command/);
  assert.equal(run(a, ''), '');
});

test('state is not shared between App instances (clean start)', () => {
  const a = new App(); run(a, 'login admin'); run(a, 'add Dune');
  const b = new App(); run(b, 'login admin');
  assert.equal(run(b, 'list'), 'No books are registered');
});
