import { useEffect, useRef } from "react";

type Timer = ReturnType<typeof setTimeout>;

/**
 * `later(callback, ms)`: a timeout that is dropped if the screen goes away
 * first, so a fake signer finishing late can't navigate from somewhere else.
 */
export function useLater() {
  const timers = useRef<Timer[]>([]);
  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending) {
        clearTimeout(timer);
      }
    };
  }, []);
  return (callback: () => void, ms: number) => {
    timers.current.push(setTimeout(callback, ms));
  };
}
