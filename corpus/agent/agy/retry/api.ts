const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_BASE_DELAY_MS = 100;

export interface RetryOptions {
  maxRetries?: number;
  baseDelayMs?: number;
}

function isRetryableStatus(status: number): boolean {
  return status >= 500 && status < 600;
}

function isAbortError(error: unknown, signal?: AbortSignal | null): boolean {
  if (signal?.aborted) return true;
  return error instanceof Error && error.name === 'AbortError';
}

function sleep(ms: number, signal?: AbortSignal | null): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason ?? new DOMException('Aborted', 'AbortError'));
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Fetches JSON from `url`, retrying transient network errors and 5xx responses
 * with exponential backoff.
 */
export async function fetchJson<T>(
  url: string,
  init?: RequestInit,
  options?: RetryOptions,
): Promise<T> {
  const maxRetries = options?.maxRetries ?? DEFAULT_MAX_RETRIES;
  const baseDelayMs = options?.baseDelayMs ?? DEFAULT_BASE_DELAY_MS;

  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, init);
    } catch (error) {
      if (attempt >= maxRetries || isAbortError(error, init?.signal)) {
        throw error;
      }
      await sleep(baseDelayMs * 2 ** attempt, init?.signal);
      continue;
    }

    if (res.ok) {
      return res.json() as Promise<T>;
    }

    if (attempt < maxRetries && isRetryableStatus(res.status)) {
      await res.body?.cancel?.().catch(() => {});
      await sleep(baseDelayMs * 2 ** attempt, init?.signal);
      continue;
    }

    throw new Error(`HTTP ${res.status} for ${url}`);
  }
}
