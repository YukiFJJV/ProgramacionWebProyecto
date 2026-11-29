import { useEffect } from 'react';

const maximumTimeout = 2_147_483_647;

export function useSessionExpiry(
  expiresAt: number | null,
  onExpire: () => void,
) {
  useEffect(() => {
    if (expiresAt === null) {
      return;
    }

    const expirationTime = expiresAt * 1000;
    let timeoutId: number | undefined;
    let isCancelled = false;

    function checkExpiration() {
      if (isCancelled) {
        return;
      }

      const remainingMilliseconds = expirationTime - Date.now();
      if (remainingMilliseconds <= 0) {
        onExpire();
        return;
      }

      timeoutId = window.setTimeout(
        checkExpiration,
        Math.min(remainingMilliseconds, maximumTimeout),
      );
    }

    checkExpiration();

    return () => {
      isCancelled = true;
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [expiresAt, onExpire]);
}
