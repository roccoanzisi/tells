const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function withRetry(task, { attempts = 3, delayMs = 2000 } = {}) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      return await task(i);
    } catch (error) {
      lastError = error;
      if (i < attempts - 1) await sleep(delayMs * 2 ** i);
    }
  }
  throw lastError;
}
