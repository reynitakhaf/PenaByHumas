import React from 'react';
import { STATUS_META, WOBBLY } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { ContentStatus } from '../../types/penahumas';

interface StatusBadgeProps {
  status: ContentStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const { isMobile, isTablet } = useBreakpoint();
  const meta = STATUS_META[status];

  const rotate = isMobile
    ? meta.rotateMobile
    : isTablet
      ? meta.rotateTablet
      : meta.rotateDesktop;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-normal text-[#2d2d2d] border-2 border-[#2d2d2d] whitespace-nowrap shrink-0 ${
        meta.borderStyle === 'dashed' ? 'border-dashed' : 'border-solid'
      } ${className}`}
      style={{
        borderRadius: WOBBLY.wobblySm,
        background: meta.background,
        boxShadow: '2px 2px 0px 0px #2d2d2d',
        transform: `rotate(${rotate})`,
      }}
    >
      <span aria-hidden="true" className="text-xs leading-none">
        {meta.symbol}
      </span>
      <span>{meta.label}</span>
    </span>
  );
};
