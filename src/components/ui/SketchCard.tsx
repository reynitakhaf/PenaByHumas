import React from 'react';
import { GRADIENTS, PastelVariant, SHADOWS, WOBBLY } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

interface SketchCardProps {
  children: React.ReactNode;
  variant?: PastelVariant;
  decoration?: 'none' | 'tape' | 'tack-pink' | 'tack-blue';
  rotate?: 'none' | 'left' | 'right';
  shadow?: 'soft' | 'hard' | 'strong';
  dashed?: boolean;
  stickyLabel?: string;
  className?: string;
  onClick?: () => void;
}

export const SketchCard: React.FC<SketchCardProps> = ({
  children,
  variant = 'default',
  decoration = 'none',
  rotate = 'none',
  shadow = 'soft',
  dashed = false,
  stickyLabel,
  className = '',
  onClick,
}) => {
  const { isMobile, isTablet } = useBreakpoint();

  const background =
    variant === 'pink'
      ? GRADIENTS.pink
      : variant === 'yellow'
        ? GRADIENTS.yellow
        : variant === 'green'
          ? GRADIENTS.green
          : variant === 'blue'
            ? GRADIENTS.blue
            : '#FFFFFF';

  const getRotateDeg = () => {
    if (rotate === 'none') return '0deg';
    const mag = isMobile ? 0.8 : isTablet ? 1.2 : 1.6;
    return rotate === 'left' ? `-${mag}deg` : `${mag}deg`;
  };

  const getBoxShadow = () => {
    if (shadow === 'soft') return SHADOWS.soft;
    if (shadow === 'strong') return isMobile ? SHADOWS.mobile : SHADOWS.strong;
    return isMobile ? SHADOWS.mobile : SHADOWS.standard;
  };

  // Show tape/tack on tablet & desktop, keep mobile clean to avoid visual clutter
  const showDecoration = !isMobile && decoration !== 'none';

  return (
    <div
      onClick={onClick}
      className={`relative p-4 md:p-5 border-2 ${
        dashed ? 'border-dashed' : 'border-solid'
      } border-[#2d2d2d] text-[#2d2d2d] ${
        onClick ? 'cursor-pointer sketch-pressable' : ''
      } ${className}`}
      style={{
        borderRadius: WOBBLY.wobblyMd,
        background,
        boxShadow: getBoxShadow(),
        transform: rotate !== 'none' ? `rotate(${getRotateDeg()})` : undefined,
      }}
    >
      {/* Masking tape decoration */}
      {showDecoration && decoration === 'tape' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 bg-[#FFE26F]/85 border-2 border-[#2d2d2d] -rotate-2 z-10"
          style={{ borderRadius: WOBBLY.wobblySm }}
        />
      )}

      {/* Pink or Blue Thumbtack decoration */}
      {showDecoration && (decoration === 'tack-pink' || decoration === 'tack-blue') && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 right-5 w-5 h-5 border-2 border-[#2d2d2d] z-10 flex items-center justify-center"
          style={{
            borderRadius: WOBBLY.wobblyCircle,
            backgroundColor: decoration === 'tack-pink' ? '#EF3D8B' : '#61D0F0',
            boxShadow: '2px 2px 0px 0px #2d2d2d',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#2d2d2d]" />
        </span>
      )}

      {/* Sticky-note section tag */}
      {stickyLabel && (
        <div
          className="inline-block mb-3 px-3 py-0.5 text-sm font-bold border-2 border-[#2d2d2d] -rotate-1"
          style={{
            borderRadius: WOBBLY.wobblySm,
            background: GRADIENTS.yellow,
            boxShadow: '2px 2px 0px 0px #2d2d2d',
          }}
        >
          {stickyLabel}
        </div>
      )}

      {children}
    </div>
  );
};
