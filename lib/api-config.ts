// api-config.ts

// Rate-limiting/debouncing wrapper function intended for real API calls
export const debounce = <T extends (...args: any[]) => void>(func: T, delay: number) => {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };
};

export const rateLimit = <T extends (...args: any[]) => Promise<any>>(func: T, limitMs: number) => {
  let lastCall = 0;
  return async (...args: Parameters<T>): Promise<ReturnType<T> | null> => {
    const now = Date.now();
    if (now - lastCall < limitMs) {
      console.warn("Rate limit exceeded. Skipping API call.");
      return null; // Or throw an error depending on requirements
    }
    lastCall = now;
    return func(...args);
  };
};
