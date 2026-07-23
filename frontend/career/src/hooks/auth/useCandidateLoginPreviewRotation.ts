import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';

import { KEYBOARD_KEY } from '#/constants';

const INTERVAL_MS = 3500;
const SLIDE_COUNT = 3;

export function useCandidateLoginPreviewRotation() {
  const [activeIndex, setActiveIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const show = useCallback((index: number, relative = false) => {
    if (relative) {
      setActiveIndex(prev => (prev + index + SLIDE_COUNT) % SLIDE_COUNT);
      return;
    }
    setActiveIndex((index + SLIDE_COUNT) % SLIDE_COUNT);
  }, []);

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    if (reduceMotion || timerRef.current) {
      return;
    }
    timerRef.current = setInterval(() => {
      setActiveIndex(current => (current + 1) % SLIDE_COUNT);
    }, INTERVAL_MS);
  }, [reduceMotion]);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  const handleDotSelect = (index: number) => {
    show(index);
    stop();
    start();
  };

  const handleDotKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== KEYBOARD_KEY.ARROW_RIGHT && event.key !== KEYBOARD_KEY.ARROW_LEFT) {
      return;
    }
    event.preventDefault();
    const delta = event.key === KEYBOARD_KEY.ARROW_RIGHT ? 1 : -1;
    show(delta, true);
    stop();
    start();
  };

  const handlePreviewMouseEnter = () => stop();
  const handlePreviewMouseLeave = () => start();
  const handlePreviewFocusIn = () => stop();
  const handlePreviewFocusOut = () => start();

  return {
    activeIndex,
    handleDotKeyDown,
    handleDotSelect,
    handlePreviewFocusIn,
    handlePreviewFocusOut,
    handlePreviewMouseEnter,
    handlePreviewMouseLeave,
    slideCount: SLIDE_COUNT,
  };
}
