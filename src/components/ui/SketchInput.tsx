import React from 'react';
import { WOBBLY } from '../../config/tokens';

interface BaseFieldProps {
  label: string;
  error?: string;
  helper?: string;
  required?: boolean;
}

type SketchInputProps = BaseFieldProps & React.InputHTMLAttributes<HTMLInputElement>;

export const SketchInput: React.FC<SketchInputProps> = ({
  label,
  error,
  helper,
  required,
  id,
  className = '',
  style,
  ...props
}) => {
  const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={inputId} className="text-base md:text-lg text-[#2d2d2d] font-bold">
        {label}
        {required && <span className="text-[#EF3D8B] ml-1">*</span>}
      </label>
      <input
        id={inputId}
        className={`w-full min-h-[48px] px-4 py-2.5 text-base bg-white text-[#2d2d2d] border-2 ${
          error ? 'border-[#EF3D8B]' : 'border-[#2d2d2d]'
        } placeholder:text-[#2d2d2d]/40 focus:outline-none focus:border-[#61D0F0] focus:ring-4 focus:ring-[#61D0F0]/30 transition-colors ${className}`}
        style={{
          borderRadius: WOBBLY.wobblySm,
          ...style,
        }}
        {...props}
      />
      {helper && !error && <p className="text-sm text-[#2d2d2d]/75">{helper}</p>}
      {error && <p className="text-sm text-[#EF3D8B] font-bold">✎ {error}</p>}
    </div>
  );
};

type SketchTextareaProps = BaseFieldProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const SketchTextarea: React.FC<SketchTextareaProps> = ({
  label,
  error,
  helper,
  required,
  id,
  className = '',
  style,
  rows = 3,
  ...props
}) => {
  const inputId = id || `textarea-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={inputId} className="text-base md:text-lg text-[#2d2d2d] font-bold">
        {label}
        {required && <span className="text-[#EF3D8B] ml-1">*</span>}
      </label>
      <textarea
        id={inputId}
        rows={rows}
        className={`w-full min-h-[96px] px-4 py-2.5 text-base bg-white text-[#2d2d2d] border-2 ${
          error ? 'border-[#EF3D8B]' : 'border-[#2d2d2d]'
        } placeholder:text-[#2d2d2d]/40 focus:outline-none focus:border-[#61D0F0] focus:ring-4 focus:ring-[#61D0F0]/30 transition-colors ${className}`}
        style={{
          borderRadius: WOBBLY.wobblyMd,
          ...style,
        }}
        {...props}
      />
      {helper && !error && <p className="text-sm text-[#2d2d2d]/75">{helper}</p>}
      {error && <p className="text-sm text-[#EF3D8B] font-bold">✎ {error}</p>}
    </div>
  );
};

type SketchSelectProps = BaseFieldProps & React.SelectHTMLAttributes<HTMLSelectElement>;

export const SketchSelect: React.FC<SketchSelectProps> = ({
  label,
  error,
  helper,
  required,
  id,
  children,
  className = '',
  style,
  ...props
}) => {
  const inputId = id || `select-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={inputId} className="text-base md:text-lg text-[#2d2d2d] font-bold">
        {label}
        {required && <span className="text-[#EF3D8B] ml-1">*</span>}
      </label>
      <select
        id={inputId}
        className={`w-full min-h-[48px] px-4 py-2.5 text-base bg-white text-[#2d2d2d] border-2 ${
          error ? 'border-[#EF3D8B]' : 'border-[#2d2d2d]'
        } focus:outline-none focus:border-[#61D0F0] focus:ring-4 focus:ring-[#61D0F0]/30 transition-colors cursor-pointer ${className}`}
        style={{
          borderRadius: WOBBLY.wobblySm,
          ...style,
        }}
        {...props}
      >
        {children}
      </select>
      {helper && !error && <p className="text-sm text-[#2d2d2d]/75">{helper}</p>}
      {error && <p className="text-sm text-[#EF3D8B] font-bold">✎ {error}</p>}
    </div>
  );
};
