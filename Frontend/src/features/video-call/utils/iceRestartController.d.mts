export interface IceRestartController {
  requestRetry: () => void;
  retryNow: () => void;
  markConnected: () => void;
  cancel: () => void;
  getAttemptCount: () => number;
  getIsExhausted: () => boolean;
}

export interface IceRestartControllerOptions {
  onAttempt: (attempt: number) => void | Promise<void>;
  onAttemptError: (error: unknown, attempt: number) => void;
  onExhausted: () => void;
  onRecovered: () => void;
  responseTimeoutMs?: number;
  setTimer?: (callback: () => void, delay: number) => unknown;
  clearTimer?: (timer: unknown) => void;
}

export function createIceRestartController(
  options: IceRestartControllerOptions,
): IceRestartController;
