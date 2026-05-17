import { useCallback, useEffect, useRef } from 'react';

const useDebounce = (callback, delay) => {
  const timerRef = useRef(null);
  const callbackRef = useRef(callback);

  // Keep callbackRef up to date without changing the debounced function identity
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const debouncedFn = useCallback(
    (...args) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    },
    [delay]
  );

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  return debouncedFn;
};

export default useDebounce;
