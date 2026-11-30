import assert from 'node:assert/strict';
import test from 'node:test';
import { createIceRestartController } from '../src/features/video-call/utils/iceRestartController.mjs';

function createFakeTimers() {
  let now = 0;
  let nextId = 0;
  const timers = new Map();

  return {
    setTimer(callback, delay) {
      const id = ++nextId;
      timers.set(id, { callback, at: now + delay });
      return id;
    },
    clearTimer(id) {
      timers.delete(id);
    },
    async advanceBy(milliseconds) {
      const target = now + milliseconds;
      for (;;) {
        const next = [...timers.entries()]
          .filter(([, timer]) => timer.at <= target)
          .sort((left, right) => left[1].at - right[1].at)[0];
        if (!next) {
          break;
        }

        const [id, timer] = next;
        timers.delete(id);
        now = timer.at;
        timer.callback();
        await Promise.resolve();
        await Promise.resolve();
      }
      now = target;
    },
  };
}

test('backs off by 2, 4 and 8 seconds, then stops after three failures', async () => {
  const timers = createFakeTimers();
  const attempts = [];
  let exhausted = 0;
  const controller = createIceRestartController({
    onAttempt: (attempt) => {
      attempts.push(attempt);
      throw new Error('restart failed');
    },
    onAttemptError: () => {},
    onExhausted: () => {
      exhausted += 1;
    },
    onRecovered: () => {},
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
  });

  controller.requestRetry();
  await timers.advanceBy(1999);
  assert.deepEqual(attempts, []);
  await timers.advanceBy(1);
  assert.deepEqual(attempts, [1]);
  await timers.advanceBy(3999);
  assert.deepEqual(attempts, [1]);
  await timers.advanceBy(1);
  assert.deepEqual(attempts, [1, 2]);
  await timers.advanceBy(7999);
  assert.deepEqual(attempts, [1, 2]);
  await timers.advanceBy(1);
  assert.deepEqual(attempts, [1, 2, 3]);
  assert.equal(exhausted, 1);
  assert.equal(controller.getAttemptCount(), 3);
  assert.equal(controller.getIsExhausted(), true);
});

test('cancels a scheduled retry when the peer is closed', async () => {
  const timers = createFakeTimers();
  let attempts = 0;
  const controller = createIceRestartController({
    onAttempt: () => {
      attempts += 1;
    },
    onAttemptError: () => {},
    onExhausted: () => {},
    onRecovered: () => {},
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
  });

  controller.requestRetry();
  controller.cancel();
  await timers.advanceBy(20000);

  assert.equal(attempts, 0);
});

test('a successful connection resets the retry budget and cancels its watchdog', async () => {
  const timers = createFakeTimers();
  let attempts = 0;
  let exhausted = 0;
  const controller = createIceRestartController({
    onAttempt: () => {
      attempts += 1;
    },
    onAttemptError: () => {},
    onExhausted: () => {
      exhausted += 1;
    },
    onRecovered: () => {},
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
  });

  controller.requestRetry();
  await timers.advanceBy(2000);
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(attempts, 1);
  controller.markConnected();
  await timers.advanceBy(20000);
  assert.equal(controller.getAttemptCount(), 0);
  assert.equal(exhausted, 0);
});

test('does not overlap a retry that is awaiting connection recovery', async () => {
  const timers = createFakeTimers();
  let attempts = 0;
  const controller = createIceRestartController({
    onAttempt: () => {
      attempts += 1;
    },
    onAttemptError: () => {},
    onExhausted: () => {},
    onRecovered: () => {},
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
  });

  controller.requestRetry();
  await timers.advanceBy(2000);
  await Promise.resolve();
  await Promise.resolve();
  controller.retryNow();
  await timers.advanceBy(0);

  assert.equal(attempts, 1);
  controller.cancel();
});
