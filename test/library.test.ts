import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Library } from '../src/library';

function setup() {
  const lib = new Library();
  lib.addBook('1984');
  return lib;
}

test('lookups ignore case and whitespace', () => {
  const lib = setup();
  assert.equal(lib.borrow('a', '  1984 '), '1984');
});

test('cannot borrow a book twice or one held by someone else', () => {
  const lib = setup();
  lib.borrow('a', '1984');
  assert.throws(() => lib.borrow('a', '1984'), /already borrowed/);
  assert.throws(() => lib.borrow('b', '1984'), /not available/);
});

test('waitlist rules', () => {
  const lib = setup();
  assert.throws(() => lib.joinWaitlist('a', '1984'), /borrow it instead/);
  lib.borrow('a', '1984');
  assert.throws(() => lib.joinWaitlist('a', '1984'), /already have/);
  assert.deepEqual(lib.joinWaitlist('b', '1984'), { book: '1984', position: 1 });
  assert.throws(() => lib.joinWaitlist('b', '1984'), /already on the wait list/);
});

test('return hands the book to the first in line and shifts positions', () => {
  const lib = setup();
  lib.borrow('a', '1984');
  lib.joinWaitlist('b', '1984');
  lib.joinWaitlist('c', '1984');
  assert.deepEqual(lib.giveBack('a', '1984'), { book: '1984', handedTo: 'b' });
  assert.deepEqual(lib.statusOf('b').borrowed, ['1984']);
  assert.deepEqual(lib.statusOf('c').waitlists, [{ book: '1984', position: 1 }]);
  assert.equal(lib.listBooks()[0].available, false);
  assert.equal(lib.takeNotices('b').length, 1);
  assert.equal(lib.takeNotices('b').length, 0); // consumed once
});

test('return with empty waitlist makes the book available', () => {
  const lib = setup();
  lib.borrow('a', '1984');
  lib.giveBack('a', '1984');
  assert.equal(lib.listBooks()[0].available, true);
});
