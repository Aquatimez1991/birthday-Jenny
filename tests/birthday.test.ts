import assert from 'node:assert/strict';
import test from 'node:test';
import { birthdayStatus, DEFAULT_UNLOCK_AT } from '../lib/birthday.ts';

const midnight = Date.parse(DEFAULT_UNLOCK_AT);

test('Lima midnight corresponds to the specified UTC instant', () => {
  assert.equal(Date.parse('2026-11-29T00:00:00-05:00'), midnight);
});
test('one millisecond before midnight remains locked', () => {
  const status = birthdayStatus(midnight - 1);
  assert.equal(status.unlocked, false);
  assert.equal(status.remainingSeconds, 1);
});
test('midnight and later are unlocked with no negative countdown', () => {
  for (const now of [midnight, midnight + 1, midnight + 86400000]) {
    assert.equal(birthdayStatus(now).unlocked, true);
    assert.equal(birthdayStatus(now).remainingSeconds, 0);
  }
});
test('the countdown supports more than 24 hours', () => {
  assert.equal(birthdayStatus(midnight - 49 * 3600000).remainingSeconds, 49 * 3600);
});
test('invalid configuration fails closed', () => {
  assert.throws(() => birthdayStatus(midnight, 'not a date'));
});
