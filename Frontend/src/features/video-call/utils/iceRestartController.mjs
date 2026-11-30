const retryDelaysMs = [2000, 4000, 8000];

export function createIceRestartController({
  onAttempt,
  onAttemptError,
  onExhausted,
  onRecovered,
  responseTimeoutMs = 15000,
  setTimer = (callback, delay) => setTimeout(callback, delay),
  clearTimer = (timer) => clearTimeout(timer),
}) {
  let attempts = 0;
  let retryTimer = null;
  let responseTimer = null;
  let activeAttempt = 0;
  let generation = 0;
  let isCancelled = false;
  let isExhausted = false;

  function clearTimers() {
    if (retryTimer !== null) {
      clearTimer(retryTimer);
      retryTimer = null;
    }

    if (responseTimer !== null) {
      clearTimer(responseTimer);
      responseTimer = null;
    }
  }

  function exhaust() {
    if (isExhausted || isCancelled) {
      return;
    }

    isExhausted = true;
    onExhausted();
  }

  function scheduleNext(delay = retryDelaysMs[attempts]) {
    if (isCancelled || isExhausted || retryTimer !== null || activeAttempt > 0) {
      return;
    }

    if (attempts >= retryDelaysMs.length) {
      exhaust();
      return;
    }

    const scheduledGeneration = generation;
    retryTimer = setTimer(() => {
      retryTimer = null;
      if (isCancelled || scheduledGeneration !== generation) {
        return;
      }

      const attempt = ++attempts;
      activeAttempt = attempt;
      Promise.resolve()
        .then(() => onAttempt(attempt))
        .then(() => {
          if (
            isCancelled ||
            scheduledGeneration !== generation ||
            activeAttempt !== attempt
          ) {
            return;
          }

          responseTimer = setTimer(() => {
            responseTimer = null;
            if (
              isCancelled ||
              scheduledGeneration !== generation ||
              activeAttempt !== attempt
            ) {
              return;
            }

            activeAttempt = 0;
            scheduleNext();
          }, responseTimeoutMs);
        })
        .catch((error) => {
          if (
            isCancelled ||
            scheduledGeneration !== generation ||
            activeAttempt !== attempt
          ) {
            return;
          }

          activeAttempt = 0;
          try {
            onAttemptError(error, attempt);
          } finally {
            scheduleNext();
          }
        });
    }, delay);
  }

  return {
    requestRetry() {
      scheduleNext();
    },
    retryNow() {
      if (isCancelled || activeAttempt > 0) {
        return;
      }

      generation += 1;
      clearTimers();
      attempts = 0;
      activeAttempt = 0;
      isExhausted = false;
      onRecovered();
      scheduleNext(0);
    },
    markConnected() {
      if (isCancelled) {
        return;
      }

      generation += 1;
      clearTimers();
      attempts = 0;
      activeAttempt = 0;
      isExhausted = false;
      onRecovered();
    },
    cancel() {
      if (isCancelled) {
        return;
      }

      isCancelled = true;
      generation += 1;
      clearTimers();
      activeAttempt = 0;
    },
    getAttemptCount() {
      return attempts;
    },
    getIsExhausted() {
      return isExhausted;
    },
  };
}
