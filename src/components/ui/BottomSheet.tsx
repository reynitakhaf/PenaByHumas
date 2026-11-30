import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { GRADIENTS, SHADOWS, WOBBLY } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  variant?: 'default' | 'yellow' | 'pink' | 'blue' | 'green';
  maxWidthClass?: string;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  variant = 'default',
  maxWidthClass = 'md:max-w-xl',
}) => {
  const { isMobile } = useBreakpoint();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const headerBg =
    variant === 'pink'
      ? GRADIENTS.pink
      : variant === 'yellow'
        ? GRADIENTS.yellow
        : variant === 'blue'
          ? GRADIENTS.blue
          : variant === 'green'
            ? GRADIENTS.green
            : '#FFFEF3';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#2d2d2d]/45 p-0 md:p-6 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90dvh] flex flex-col bg-[#FFFEF3] border-[3px] border-[#2d2d2d] overflow-hidden`}
        style={{
          borderRadius: isMobile ? WOBBLY.wobblyTop : WOBBLY.wobblyMd,
          boxShadow: isMobile ? '0px -4px 0px 0px #2d2d2d' : SHADOWS.strong,
        }}
      >
        {/* Mobile drag handle */}
        {isMobile && (
          <div className="pt-3 pb-1 flex justify-center bg-[#FFFEF3]">
            <span
              aria-hidden="true"
              className="w-12 h-1.5 bg-[#2d2d2d]/30 border border-[#2d2d2d]/40"
              style={{ borderRadius: WOBBLY.wobblySm }}
            />
          </div>
        )}

        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 px-4 py-3 md:px-6 md:py-4 border-b-2 border-dashed border-[#2d2d2d]"
          style={{ background: headerBg }}
        >
          <div className="min-w-0">
            <h3 id="modal-title" className="text-xl md:text-2xl leading-snug text-[#2d2d2d]">
              {title}
            </h3>
            {subtitle && <p className="text-sm md:text-base text-[#2d2d2d]/80 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center bg-white border-2 border-[#2d2d2d] sketch-pressable cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#61D0F0]/50"
            style={{
              borderRadius: WOBBLY.wobblyCircle,
              boxShadow: '2px 2px 0px 0px #2d2d2d',
            }}
          >
            <X className="w-5 h-5" strokeWidth={2.8} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-5 sketch-scroll">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div
            className="px-4 py-3 md:px-6 md:py-4 border-t-2 border-dashed border-[#2d2d2d] bg-[#FFFEF3]"
            style={{
              paddingBottom: isMobile
                ? 'max(0.75rem, env(safe-area-inset-bottom))'
                : undefined,
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
