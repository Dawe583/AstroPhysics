/** Touch gestures: pull-to-refresh, swipe navigation, momentum scrolling. */

type SwipeDirection = "left" | "right" | "up" | "down";

interface TouchGestureOptions {
  onPullRefresh?: () => Promise<void> | void;
  onSwipe?: (dir: SwipeDirection) => void;
  pullThreshold?: number;
  swipeThreshold?: number;
  swipeVelocity?: number;
  enabled?: boolean;
  container?: HTMLElement | Window;
}

interface TouchState {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  startTime: number;
  pulling: boolean;
  refreshTriggered: boolean;
}

const DEFAULT_OPTIONS: Required<Omit<TouchGestureOptions, "onPullRefresh" | "onSwipe" | "container">> = {
  pullThreshold: 80,
  swipeThreshold: 60,
  swipeVelocity: 0.3,
  enabled: true,
};

export function useTouchGestures(options: TouchGestureOptions) {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const container = options.container ?? (typeof window !== "undefined" ? window : null);
  if (!container) return () => {};

  let state: TouchState = {
    startX: 0, startY: 0, currentX: 0, currentY: 0,
    startTime: 0, pulling: false, refreshTriggered: false,
  };

  let isAtTop = true;

  function checkAtTop() {
    if (container === window) {
      isAtTop = window.scrollY === 0;
    } else if (container instanceof HTMLElement) {
      isAtTop = container.scrollTop === 0;
    }
  }

  function getTouches(e: TouchEvent) {
    return e.touches[0] ?? e.changedTouches[0];
  }

  function handleTouchStart(e: TouchEvent) {
    if (!opts.enabled) return;
    const t = getTouches(e);
    state = {
      startX: t.clientX, startY: t.clientY,
      currentX: t.clientX, currentY: t.clientY,
      startTime: Date.now(), pulling: false, refreshTriggered: false,
    };
    checkAtTop();
  }

  function handleTouchMove(e: TouchEvent) {
    if (!opts.enabled) return;
    const t = getTouches(e);
    state.currentX = t.clientX;
    state.currentY = t.clientY;

    const deltaY = state.currentY - state.startY;
    const deltaX = state.currentX - state.startX;

    if (isAtTop && deltaY > 0 && Math.abs(deltaY) > Math.abs(deltaX)) {
      state.pulling = true;
      if (deltaY >= opts.pullThreshold && !state.refreshTriggered && options.onPullRefresh) {
        state.refreshTriggered = true;
        options.onPullRefresh();
      }
    }

    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
      state.pulling = false;
    }
  }

  function handleTouchEnd() {
    if (!opts.enabled) return;
    const deltaX = state.currentX - state.startX;
    const deltaY = state.currentY - state.startY;
    const dt = Date.now() - state.startTime;
    const vx = Math.abs(deltaX) / dt;
    const vy = Math.abs(deltaY) / dt;

    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) >= opts.swipeThreshold && vx >= opts.swipeVelocity) {
      const dir: SwipeDirection = deltaX > 0 ? "right" : "left";
      options.onSwipe?.(dir);
    } else if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) >= opts.swipeThreshold && vy >= opts.swipeVelocity) {
      const dir: SwipeDirection = deltaY > 0 ? "down" : "up";
      options.onSwipe?.(dir);
    }

    state.pulling = false;
  }

  const handler = { handleTouchStart, handleTouchMove, handleTouchEnd };
  container.addEventListener("touchstart", handler.handleTouchStart as EventListener, { passive: true });
  container.addEventListener("touchmove", handler.handleTouchMove as EventListener, { passive: true });
  container.addEventListener("touchend", handler.handleTouchEnd as EventListener, { passive: true });

  return () => {
    container.removeEventListener("touchstart", handler.handleTouchStart as EventListener);
    container.removeEventListener("touchmove", handler.handleTouchMove as EventListener);
    container.removeEventListener("touchend", handler.handleTouchEnd as EventListener);
  };
}

export function usePullToRefresh(onRefresh: () => Promise<void> | void, options: Omit<TouchGestureOptions, "onPullRefresh"> = {}) {
  return useTouchGestures({ ...options, onPullRefresh: onRefresh });
}

export function useSwipeNavigation(onSwipe: (dir: SwipeDirection) => void, options: Omit<TouchGestureOptions, "onSwipe"> = {}) {
  return useTouchGestures({ ...options, onSwipe });
}
