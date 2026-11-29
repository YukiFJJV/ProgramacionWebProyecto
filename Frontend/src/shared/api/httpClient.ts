interface ProblemDetails {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5220'
)
  .replace(/\/+$/, '');
let accessTokenProvider: () => string | null = () => null;

export function getCurrentAccessToken(): string | null {
  return accessTokenProvider();
}

export function registerAccessTokenProvider(provider: () => string | null) {
  accessTokenProvider = provider;

  return () => {
    if (accessTokenProvider === provider) {
      accessTokenProvider = () => null;
    }
  };
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await sendApiRequest(path, init);

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError(
      `El servidor devolvió una respuesta no válida (HTTP ${response.status}).`,
      response.status,
    );
  }

  if (!response.ok) {
    throw new ApiError(getProblemMessage(payload, response.status), response.status);
  }

  return payload as T;
}

export async function apiRequestNoContent(
  path: string,
  init: RequestInit = {},
): Promise<void> {
  const response = await sendApiRequest(path, init);

  if (!response.ok) {
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new ApiError(
        `El servidor devolvió una respuesta no válida (HTTP ${response.status}).`,
        response.status,
      );
    }

    throw new ApiError(getProblemMessage(payload, response.status), response.status);
  }

  if (response.status !== 204) {
    throw new ApiError(
      `El servidor devolvió una respuesta inesperada (HTTP ${response.status}).`,
      response.status,
    );
  }
}

async function sendApiRequest(
  path: string,
  init: RequestInit,
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');

  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const accessToken = accessTokenProvider();
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  try {
    return await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError('No fue posible conectar con PsyLink. Inténtalo de nuevo.');
  }
}

function getProblemMessage(payload: unknown, status: number): string {
  if (!isProblemDetails(payload)) {
    return `No se pudo completar la solicitud (HTTP ${status}).`;
  }

  const validationMessage = Object.values(payload.errors ?? {})
    .flat()
    .find((message) => message.trim().length > 0);

  return (
    payload.detail ||
    validationMessage ||
    payload.title ||
    `No se pudo completar la solicitud (HTTP ${status}).`
  );
}

function isProblemDetails(payload: unknown): payload is ProblemDetails {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }

  const details = payload as Record<string, unknown>;
  return (
    (details.title === undefined || typeof details.title === 'string') &&
    (details.detail === undefined || typeof details.detail === 'string') &&
    (details.errors === undefined ||
      (typeof details.errors === 'object' &&
        details.errors !== null &&
        Object.values(details.errors).every(
          (messages) =>
            Array.isArray(messages) &&
            messages.every((message) => typeof message === 'string'),
        )))
  );
}
