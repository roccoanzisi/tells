export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// Invoke fn after calls have stopped for ms, using the latest arguments and receiver.
export function debounce(fn, ms) {
  let timer;

  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}
