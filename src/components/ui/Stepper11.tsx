import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { GRADIENTS, WOBBLY, WORKFLOW_STEPS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

interface Stepper11Props {
  currentStep: number; // 1..11
  activeViewStep: number;
  onSelectStep: (step: number) => void;
}

export const Stepper11: React.FC<Stepper11Props> = ({
  currentStep,
  activeViewStep,
  onSelectStep,
}) => {
  const { isMobile, isTablet } = useBreakpoint();
  const [expandedMobile, setExpandedMobile] = useState(false);

  const currentMeta = WORKFLOW_STEPS.find((s) => s.step === activeViewStep) || WORKFLOW_STEPS[0];
  const progressPct = Math.round((currentStep / 11) * 100);

  if (isMobile) {
    return (
      <div
        className="p-4 bg-white border-2 border-[#2d2d2d]"
        style={{
          borderRadius: WOBBLY.wobblyMd,
          boxShadow: '3px 3px 0px 0px #2d2d2d',
        }}
      >
        <button
          type="button"
          onClick={() => setExpandedMobile((v) => !v)}
          className="w-full min-h-[48px] flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-sm text-[#2d2d2d]/75">
              Langkah {activeViewStep} dari 11 (Tahap aktif: {currentStep})
            </div>
            <div className="font-heading text-lg leading-tight truncate">
              {currentMeta.title}
            </div>
          </div>
          <span
            className="w-10 h-10 flex items-center justify-center border-2 border-[#2d2d2d] shrink-0"
            style={{ borderRadius: WOBBLY.wobblyCircle, background: GRADIENTS.yellow }}
          >
            {expandedMobile ? (
              <ChevronUp className="w-5 h-5" strokeWidth={2.8} />
            ) : (
              <ChevronDown className="w-5 h-5" strokeWidth={2.8} />
            )}
          </span>
        </button>

        {/* Sketch progress bar */}
        <div
          className="mt-3 h-4 w-full bg-[#FFFEF3] border-2 border-[#2d2d2d] overflow-hidden"
          style={{ borderRadius: WOBBLY.wobblySm }}
        >
          <div
            className="h-full border-r-2 border-[#2d2d2d] transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              background: GRADIENTS.pink,
            }}
          />
        </div>

        {expandedMobile && (
          <div className="mt-4 pt-3 border-t-2 border-dashed border-[#2d2d2d] flex flex-col gap-2">
            {WORKFLOW_STEPS.map((s) => {
              const isDone = s.step < currentStep;
              const isActive = s.step === activeViewStep;
              const isCurrentProgress = s.step === currentStep;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => {
                    onSelectStep(s.step);
                    setExpandedMobile(false);
                  }}
                  className="w-full min-h-[48px] px-3 py-2 flex items-center gap-3 text-left border-2 border-[#2d2d2d] cursor-pointer"
                  style={{
                    borderRadius: WOBBLY.wobblySm,
                    background: isActive
                      ? GRADIENTS.pink
                      : isCurrentProgress
                        ? GRADIENTS.yellow
                        : isDone
                          ? GRADIENTS.green
                          : '#FFFFFF',
                  }}
                >
                  <span
                    className="w-7 h-7 flex items-center justify-center border-2 border-[#2d2d2d] bg-white text-sm font-bold shrink-0 tabular-nums"
                    style={{ borderRadius: WOBBLY.wobblyCircle }}
                  >
                    {isDone ? <Check className="w-4 h-4" strokeWidth={3} /> : s.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-bold leading-tight">{s.title}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Tablet: Horizontal scrollable stepper
  if (isTablet) {
    return (
      <div
        className="p-4 bg-white border-2 border-[#2d2d2d]"
        style={{
          borderRadius: WOBBLY.wobblyMd,
          boxShadow: '4px 4px 0px 0px #2d2d2d',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="font-heading text-lg">Alur Kerja 11 Langkah</span>
          <span className="text-sm text-[#2d2d2d]/75 tabular-nums">
            Progres: Langkah {currentStep} dari 11
          </span>
        </div>
        <div className="overflow-x-auto pb-2 sketch-scroll">
          <div className="flex items-center gap-2 min-w-max">
            {WORKFLOW_STEPS.map((s, idx) => {
              const isDone = s.step < currentStep;
              const isSelected = s.step === activeViewStep;
              const isCurrent = s.step === currentStep;
              return (
                <React.Fragment key={s.step}>
                  <button
                    type="button"
                    onClick={() => onSelectStep(s.step)}
                    className="min-h-[48px] px-3 py-2 flex items-center gap-2 border-2 border-[#2d2d2d] cursor-pointer sketch-pressable shrink-0"
                    style={{
                      borderRadius: WOBBLY.wobblySm,
                      background: isSelected
                        ? GRADIENTS.pink
                        : isCurrent
                          ? GRADIENTS.yellow
                          : isDone
                            ? GRADIENTS.green
                            : '#FFFFFF',
                      boxShadow: isSelected ? '3px 3px 0px 0px #2d2d2d' : '2px 2px 0px 0px #2d2d2d',
                    }}
                  >
                    <span
                      className="w-6 h-6 flex items-center justify-center border-2 border-[#2d2d2d] bg-white text-xs font-bold tabular-nums"
                      style={{ borderRadius: WOBBLY.wobblyCircle }}
                    >
                      {isDone ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : s.step}
                    </span>
                    <span className="text-sm font-bold whitespace-nowrap">{s.shortTitle}</span>
                  </button>
                  {idx < WORKFLOW_STEPS.length - 1 && (
                    <span aria-hidden="true" className="text-[#2d2d2d]/60 font-bold">
                      ➜
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Desktop: Full connected stepper with wavy dashed connector
  return (
    <div
      className="p-5 bg-white border-2 border-[#2d2d2d]"
      style={{
        borderRadius: WOBBLY.wobblyMd,
        boxShadow: '4px 4px 0px 0px #2d2d2d',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl leading-tight">Peta Langkah Kampanye (1–11)</h3>
          <p className="text-sm text-[#2d2d2d]/75">
            Klik langkah untuk melihat atau mengisi detail tahap tersebut.
          </p>
        </div>
        <div
          className="px-3 py-1 border-2 border-[#2d2d2d] text-base font-bold tabular-nums"
          style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.yellow }}
        >
          Tahap Aktif: {currentStep}/11
        </div>
      </div>

      <div className="relative">
        {/* Wavy hand-drawn connecting line behind step circles */}
        <svg
          aria-hidden="true"
          className="hidden xl:block absolute top-6 left-6 right-6 w-[calc(100%-3rem)] h-5 pointer-events-none"
          viewBox="0 0 1000 20"
          preserveAspectRatio="none"
        >
          <path
            d="M 0 10 Q 50 2, 100 10 T 200 10 T 300 10 T 400 10 T 500 10 T 600 10 T 700 10 T 800 10 T 900 10 T 1000 10"
            fill="none"
            stroke="#2d2d2d"
            strokeWidth="2.5"
            strokeDasharray="7 6"
          />
        </svg>

        <div className="grid grid-cols-11 gap-1.5 relative z-10">
          {WORKFLOW_STEPS.map((s) => {
            const isDone = s.step < currentStep;
            const isSelected = s.step === activeViewStep;
            const isCurrent = s.step === currentStep;
            const bg = isSelected
              ? GRADIENTS.pink
              : isCurrent
                ? GRADIENTS.yellow
                : isDone
                  ? GRADIENTS.green
                  : '#FFFFFF';

            return (
              <button
                key={s.step}
                type="button"
                onClick={() => onSelectStep(s.step)}
                title={`${s.step}. ${s.title}`}
                className="group flex flex-col items-center gap-1.5 p-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#61D0F0]/50 rounded"
              >
                <span
                  className="w-11 h-11 flex items-center justify-center border-[2.5px] border-[#2d2d2d] text-base font-bold tabular-nums sketch-pressable"
                  style={{
                    borderRadius: WOBBLY.wobblyCircle,
                    background: bg,
                    boxShadow: isSelected ? '3px 3px 0px 0px #2d2d2d' : '2px 2px 0px 0px #2d2d2d',
                  }}
                >
                  {isDone ? <Check className="w-5 h-5" strokeWidth={3} /> : s.step}
                </span>
                <span
                  className={`text-xs text-center leading-tight px-1 ${
                    isSelected ? 'font-bold wavy-underline' : 'font-normal'
                  }`}
                >
                  {s.shortTitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
