export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const maxRetries = 3;

  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, init);
    } catch (error) {
      if (attempt === maxRetries || init?.signal?.aborted) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * 2 ** attempt));
      continue;
    }

    if (res.ok) return res.json() as Promise<T>;
    if (res.status < 500 || res.status > 599 || attempt === maxRetries) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }

    await new Promise(resolve => setTimeout(resolve, 1000 * 2 ** attempt));
  }
}
