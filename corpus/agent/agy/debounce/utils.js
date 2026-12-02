export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Creates a debounced function that delays invoking `fn` until `ms` milliseconds
 * have elapsed since the last time the debounced function was called.
 */
export function debounce(fn, ms = 0) {
  if (typeof fn !== 'function') {
    throw new TypeError('Expected fn to be a function');
  }

  let timerId;

  function debounced(...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = undefined;
      fn.apply(this, args);
    }, ms);
  }

  debounced.cancel = () => {
    clearTimeout(timerId);
    timerId = undefined;
  };

  return debounced;
}
