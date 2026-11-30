import { useEffect, useState } from 'react';
import { BREAKPOINTS } from '../config/tokens';

export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

function getBreakpoint(width: number): Breakpoint {
  if (width <= BREAKPOINTS.mobileMax) return 'mobile';
  if (width <= BREAKPOINTS.tabletMax) return 'tablet';
  return 'desktop';
}

export function useBreakpoint() {
  const [width, setWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [canHover, setCanHover] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(hover: hover)').matches
      : true
  );

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);

    const mq = window.matchMedia('(hover: hover)');
    const handleHoverChange = (e: MediaQueryListEvent) => setCanHover(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', handleHoverChange);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (mq.removeEventListener) {
        mq.removeEventListener('change', handleHoverChange);
      }
    };
  }, []);

  const breakpoint = getBreakpoint(width);

  return {
    breakpoint,
    width,
    isMobile: breakpoint === 'mobile',
    isTablet: breakpoint === 'tablet',
    isDesktop: breakpoint === 'desktop',
    isWide: width >= BREAKPOINTS.wideMin,
    canHover,
  };
}
