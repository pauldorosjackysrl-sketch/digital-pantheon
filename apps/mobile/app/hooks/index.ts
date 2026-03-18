'use client';

// ============================================================================
// Pantheon Mobile - Custom Hooks
// ============================================================================

export * from './useTasks';
export * from './useProjects';
export * from './useAgents';

import { useState, useRef, useCallback, useEffect } from 'react';
import { PanInfo, useMotionValue, useTransform } from 'framer-motion';

// ----------------------------------------------------------------------------
// useSwipeable - Swipe gesture handler for mobile
// ----------------------------------------------------------------------------
interface UseSwipeableOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
  preventDefaultTouchmove?: boolean;
}

export function useSwipeable(options: UseSwipeableOptions) {
  const {
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    threshold = 100,
    preventDefaultTouchmove = true,
  } = options;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const handleDragEnd = useCallback(
    (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const { offset, velocity } = info;
      const swipeThreshold = threshold;
      const velocityThreshold = 500;

      // Horizontal swipe
      if (Math.abs(offset.x) > Math.abs(offset.y)) {
        if (offset.x < -swipeThreshold || velocity.x < -velocityThreshold) {
          onSwipeLeft?.();
        } else if (offset.x > swipeThreshold || velocity.x > velocityThreshold) {
          onSwipeRight?.();
        }
      }
      // Vertical swipe
      else {
        if (offset.y < -swipeThreshold || velocity.y < -velocityThreshold) {
          onSwipeUp?.();
        } else if (offset.y > swipeThreshold || velocity.y > velocityThreshold) {
          onSwipeDown?.();
        }
      }
    },
    [onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, threshold]
  );

  return {
    x,
    y,
    handleDragEnd,
    dragProps: {
      drag: 'x' as const,
      dragConstraints: { left: 0, right: 0 },
      dragElastic: 0.3,
      onDragEnd: handleDragEnd,
      style: { x },
    },
  };
}

// ----------------------------------------------------------------------------
// useSwipeActions - Swipe actions with reveal animation
// ----------------------------------------------------------------------------
interface UseSwipeActionsOptions {
  onSwipeComplete?: () => void;
  onSwipeDelete?: () => void;
  threshold?: number;
}

export function useSwipeActions(options: UseSwipeActionsOptions) {
  const { onSwipeComplete, onSwipeDelete, threshold = 100 } = options;
  
  const x = useMotionValue(0);
  const [isDragging, setIsDragging] = useState(false);
  const [action, setAction] = useState<'complete' | 'delete' | null>(null);

  const background = useTransform(
    x,
    [-threshold * 1.5, 0, threshold * 1.5],
    ['#ef4444', '#f8fafc', '#10b981']
  );

  const handleDragStart = useCallback(() => {
    setIsDragging(true);
    setAction(null);
  }, []);

  const handleDrag = useCallback(
    (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const { offset } = info;
      if (offset.x > threshold) {
        setAction('complete');
      } else if (offset.x < -threshold) {
        setAction('delete');
      } else {
        setAction(null);
      }
    },
    [threshold]
  );

  const handleDragEnd = useCallback(
    (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const { offset } = info;
      setIsDragging(false);

      if (offset.x > threshold) {
        onSwipeComplete?.();
      } else if (offset.x < -threshold) {
        onSwipeDelete?.();
      }
    },
    [onSwipeComplete, onSwipeDelete, threshold]
  );

  return {
    x,
    background,
    isDragging,
    action,
    handlers: {
      drag: 'x' as const,
      dragConstraints: { left: -200, right: 200 },
      dragElastic: 0.1,
      onDragStart: handleDragStart,
      onDrag: handleDrag,
      onDragEnd: handleDragEnd,
      style: { x },
    },
  };
}

// ----------------------------------------------------------------------------
// useInfiniteScroll - Infinite scroll for mobile lists
// ----------------------------------------------------------------------------
interface UseInfiniteScrollOptions {
  onLoadMore: () => Promise<void>;
  hasMore: boolean;
  threshold?: number;
}

export function useInfiniteScroll(options: UseInfiniteScrollOptions) {
  const { onLoadMore, hasMore, threshold = 100 } = options;
  const [isLoading, setIsLoading] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const targetRef = useRef<HTMLDivElement | null>(null);

  const setTargetRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isLoading || !hasMore) return;
      
      if (observerRef.current) {
        observerRef.current.disconnect();
      }

      observerRef.current = new IntersectionObserver(
        async (entries) => {
          if (entries[0].isIntersecting && hasMore && !isLoading) {
            setIsLoading(true);
            await onLoadMore();
            setIsLoading(false);
          }
        },
        { rootMargin: `${threshold}px` }
      );

      if (node) {
        observerRef.current.observe(node);
        targetRef.current = node;
      }
    },
    [onLoadMore, hasMore, isLoading, threshold]
  );

  useEffect(() => {
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  return { setTargetRef, isLoading };
}

// ----------------------------------------------------------------------------
// useBottomSheet - Mobile bottom sheet behavior
// ----------------------------------------------------------------------------
interface UseBottomSheetOptions {
  onClose?: () => void;
  snapPoints?: number[];
}

export function useBottomSheet(options: UseBottomSheetOptions = {}) {
  const { onClose, snapPoints = [25, 50, 85] } = options;
  const [isOpen, setIsOpen] = useState(false);
  const [currentSnap, setCurrentSnap] = useState(0);
  const y = useMotionValue(0);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => {
    setIsOpen(false);
    onClose?.();
  }, [onClose]);

  const snapTo = useCallback((index: number) => {
    setCurrentSnap(Math.max(0, Math.min(index, snapPoints.length - 1)));
  }, [snapPoints.length]);

  const handleDragEnd = useCallback(
    (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const { offset, velocity } = info;
      
      // Close if swiped down fast or far
      if (offset.y > 100 || velocity.y > 500) {
        close();
        return;
      }

      // Snap to nearest point
      const currentY = y.get();
      const windowHeight = window.innerHeight;
      const currentPercent = Math.abs(currentY) / windowHeight * 100;
      
      let closestSnap = 0;
      let minDiff = Infinity;
      
      snapPoints.forEach((point, index) => {
        const diff = Math.abs(point - currentPercent);
        if (diff < minDiff) {
          minDiff = diff;
          closestSnap = index;
        }
      });
      
      snapTo(closestSnap);
    },
    [close, snapPoints, snapTo, y]
  );

  return {
    isOpen,
    currentSnap,
    y,
    open,
    close,
    snapTo,
    handlers: {
      drag: 'y' as const,
      dragConstraints: { top: 0, bottom: 0 },
      dragElastic: 0.2,
      onDragEnd: handleDragEnd,
      style: { y },
    },
  };
}

// ----------------------------------------------------------------------------
// useMobileViewport - Handle mobile viewport and safe areas
// ----------------------------------------------------------------------------
interface ViewportInfo {
  height: number;
  width: number;
  safeAreaTop: number;
  safeAreaBottom: number;
  isLandscape: boolean;
  keyboardOpen: boolean;
}

export function useMobileViewport() {
  const [viewport, setViewport] = useState<ViewportInfo>({
    height: 0,
    width: 0,
    safeAreaTop: 0,
    safeAreaBottom: 0,
    isLandscape: false,
    keyboardOpen: false,
  });

  useEffect(() => {
    const updateViewport = () => {
      const height = window.visualViewport?.height || window.innerHeight;
      const width = window.visualViewport?.width || window.innerWidth;
      
      // Get safe area insets from CSS variables or default to 0
      const safeAreaTop = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--sat') || '0'
      );
      const safeAreaBottom = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--sab') || '0'
      );

      setViewport({
        height,
        width,
        safeAreaTop,
        safeAreaBottom,
        isLandscape: width > height,
        keyboardOpen: window.visualViewport ? window.visualViewport.height < window.innerHeight : false,
      });
    };

    updateViewport();
    
    window.addEventListener('resize', updateViewport);
    window.visualViewport?.addEventListener('resize', updateViewport);
    
    return () => {
      window.removeEventListener('resize', updateViewport);
      window.visualViewport?.removeEventListener('resize', updateViewport);
    };
  }, []);

  return viewport;
}

// ----------------------------------------------------------------------------
// usePullToRefresh - Pull to refresh gesture
// ----------------------------------------------------------------------------
interface UsePullToRefreshOptions {
  onRefresh: () => Promise<void>;
  threshold?: number;
}

export function usePullToRefresh(options: UsePullToRefreshOptions) {
  const { onRefresh, threshold = 80 } = options;
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullProgress, setPullProgress] = useState(0);
  const startY = useRef(0);
  const isPulling = useRef(false);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    // Only start pull if at top of scroll
    if (window.scrollY === 0) {
      startY.current = e.touches[0].clientY;
      isPulling.current = true;
    }
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!isPulling.current) return;

    const currentY = e.touches[0].clientY;
    const diff = currentY - startY.current;

    if (diff > 0 && window.scrollY === 0) {
      // Prevent default only if pulling down at top
      e.preventDefault();
      const progress = Math.min(diff / threshold, 1);
      setPullProgress(progress);
    }
  }, [threshold]);

  const handleTouchEnd = useCallback(async () => {
    if (!isPulling.current) return;
    
    isPulling.current = false;
    
    if (pullProgress >= 1) {
      setIsRefreshing(true);
      await onRefresh();
      setIsRefreshing(false);
    }
    
    setPullProgress(0);
  }, [onRefresh, pullProgress]);

  useEffect(() => {
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  return { isRefreshing, pullProgress };
}

// ----------------------------------------------------------------------------
// useDoubleTap - Double tap detection
// ----------------------------------------------------------------------------
interface UseDoubleTapOptions {
  onDoubleTap: () => void;
  delay?: number;
}

export function useDoubleTap(options: UseDoubleTapOptions) {
  const { onDoubleTap, delay = 300 } = options;
  const lastTap = useRef(0);

  const handleTap = useCallback(() => {
    const now = Date.now();
    if (now - lastTap.current < delay) {
      onDoubleTap();
      lastTap.current = 0;
    } else {
      lastTap.current = now;
    }
  }, [onDoubleTap, delay]);

  return handleTap;
}