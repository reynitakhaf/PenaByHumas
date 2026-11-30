import React from 'react';
import { GRADIENTS, SHADOWS, WOBBLY } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

export type SketchButtonVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'ghost';

interface SketchButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: SketchButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
}

export const SketchButton: React.FC<SketchButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  children,
  className = '',
  disabled,
  style,
  ...props
}) => {
  const { isMobile, canHover } = useBreakpoint();
  const [hovered, setHovered] = React.useState(false);

  const getBackground = () => {
    if (disabled) return '#E0E8FA';
    if (hovered && canHover) {
      if (variant === 'primary') return GRADIENTS.solidPink;
      if (variant === 'secondary') return GRADIENTS.solidBlue;
      if (variant === 'success') return GRADIENTS.solidGreen;
      if (variant === 'warning') return GRADIENTS.solidYellow;
      return '#FFFEF3';
    }
    if (variant === 'primary') return GRADIENTS.pink;
    if (variant === 'secondary') return GRADIENTS.blue;
    if (variant === 'success') return GRADIENTS.green;
    if (variant === 'warning') return GRADIENTS.yellow;
    return '#FFFFFF';
  };

  const sizeClasses =
    size === 'sm'
      ? 'min-h-[48px] px-4 py-2 text-base md:text-lg'
      : size === 'lg'
        ? 'min-h-[52px] px-6 py-3 text-lg md:text-xl lg:text-2xl'
        : 'min-h-[48px] px-5 py-2.5 text-lg md:text-xl';

  return (
    <button
      type={props.type || 'button'}
      disabled={disabled}
      onMouseEnter={(e) => {
        setHovered(true);
        props.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setHovered(false);
        props.onMouseLeave?.(e);
      }}
      className={`sketch-pressable inline-flex items-center justify-center gap-2 font-normal text-[#2d2d2d] border-[3px] border-[#2d2d2d] select-none cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#61D0F0]/50 disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap shrink-0 ${sizeClasses} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      style={{
        borderRadius: WOBBLY.wobbly,
        background: getBackground(),
        boxShadow: disabled
          ? '2px 2px 0px 0px rgba(45,45,45,0.35)'
          : isMobile
            ? SHADOWS.mobile
            : SHADOWS.standard,
        ...style,
      }}
      {...props}
    >
      {icon && <span className="shrink-0 inline-flex items-center">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};
