import test from 'node:test';
import assert from 'node:assert/strict';
import { checkEmail, checkUsername, checkNewPassword, explain } from '../src/lib/validate.js';

test('email', () => {
  assert.equal(checkEmail('a@b.co'), '');
  assert.notEqual(checkEmail('a@b'), '');
});
test('username', () => {
  assert.equal(checkUsername('xela.prog_1'), '');
  assert.notEqual(checkUsername('ab'), '');
  assert.notEqual(checkUsername('has space'), '');
});
test('password', () => {
  assert.equal(checkNewPassword('12345678'), '');
  assert.notEqual(checkNewPassword('1234567'), '');
});
test('messages say what is wrong', () => {
  assert.match(checkUsername('me@gmail.com'), /Not an email/);
  assert.match(checkUsername('a b'), /No spaces/);
  assert.match(checkNewPassword('abc'), /3 of at least 8/);
  assert.equal(explain({ message: 'Invalid login credentials' }), 'Wrong email or password');
});
