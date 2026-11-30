import React from 'react';
import { GRADIENTS, WOBBLY } from '../../config/tokens';
import { SketchButton } from './SketchButton';

interface EmptyStateProps {
  emoji?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  emoji = '📝',
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div
      className="p-6 md:p-8 text-center bg-white border-2 border-dashed border-[#2d2d2d] flex flex-col items-center gap-3"
      style={{
        borderRadius: WOBBLY.wobblyMd,
        boxShadow: '3px 3px 0px 0px rgba(45,45,45,0.1)',
      }}
    >
      <div
        className="w-16 h-16 flex items-center justify-center text-3xl border-2 border-[#2d2d2d] -rotate-2"
        style={{
          borderRadius: WOBBLY.wobblyCircle,
          background: GRADIENTS.yellow,
          boxShadow: '3px 3px 0px 0px #2d2d2d',
        }}
        aria-hidden="true"
      >
        {emoji}
      </div>
      <h4 className="text-xl md:text-2xl text-[#2d2d2d]">{title}</h4>
      <p className="text-base text-[#2d2d2d]/80 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-2">
          <SketchButton variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </SketchButton>
        </div>
      )}
    </div>
  );
};
