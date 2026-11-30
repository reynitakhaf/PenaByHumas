import React from 'react';
import { GRADIENTS, WOBBLY, WORKFLOW_STEPS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

interface FlowchartMiniProps {
  activeStep: number;
  campaignName?: string;
  onStepClick?: (step: number) => void;
}

export const FlowchartMini: React.FC<FlowchartMiniProps> = ({
  activeStep,
  campaignName,
  onStepClick,
}) => {
  const { isMobile } = useBreakpoint();

  const getNodeBg = (type: string, isActive: boolean, isPast: boolean) => {
    if (isActive) {
      if (type === 'start' || type === 'end') return GRADIENTS.solidGreen;
      if (type === 'decision') return GRADIENTS.solidYellow;
      if (type === 'io') return GRADIENTS.solidBlue;
      return GRADIENTS.solidPink;
    }
    if (type === 'start' || type === 'end') return GRADIENTS.green;
    if (type === 'decision') return GRADIENTS.yellow;
    if (type === 'io') return GRADIENTS.blue;
    return isPast ? GRADIENTS.pink : GRADIENTS.pink;
  };

  // Mobile: vertical scrollable hand-drawn flowchart with explicit loop indicators
  if (isMobile) {
    return (
      <div
        className="p-4 bg-white border-2 border-[#2d2d2d]"
        style={{ borderRadius: WOBBLY.wobblyMd, boxShadow: '3px 3px 0px 0px #2d2d2d' }}
      >
        <div className="mb-3">
          <h3 className="text-xl leading-tight">Alur Kerja Kampanye</h3>
          {campaignName && (
            <p className="text-sm text-[#2d2d2d]/75 truncate">Sorotan: {campaignName}</p>
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-2 mb-4 text-xs">
          <span className="px-2 py-0.5 border border-[#2d2d2d]" style={{ background: GRADIENTS.green, borderRadius: WOBBLY.wobblySm }}>
            Mulai/Selesai
          </span>
          <span className="px-2 py-0.5 border border-[#2d2d2d]" style={{ background: GRADIENTS.pink, borderRadius: WOBBLY.wobblySm }}>
            Proses
          </span>
          <span className="px-2 py-0.5 border border-[#2d2d2d]" style={{ background: GRADIENTS.yellow, borderRadius: WOBBLY.wobblySm }}>
            Keputusan
          </span>
          <span className="px-2 py-0.5 border border-[#2d2d2d]" style={{ background: GRADIENTS.blue, borderRadius: WOBBLY.wobblySm }}>
            Input/Output
          </span>
        </div>

        <div className="max-h-[340px] overflow-y-auto pr-1 sketch-scroll flex flex-col items-center gap-2">
          {WORKFLOW_STEPS.map((node, idx) => {
            const isActive = node.step === activeStep;
            const bg = getNodeBg(node.nodeType, isActive, node.step < activeStep);
            return (
              <React.Fragment key={node.step}>
                <button
                  type="button"
                  onClick={() => onStepClick?.(node.step)}
                  className={`w-full min-h-[48px] px-3 py-2 text-left border-2 border-[#2d2d2d] flex items-center justify-between gap-2 cursor-pointer ${
                    isActive ? 'ring-4 ring-[#EF3D8B]/35' : 'opacity-90'
                  }`}
                  style={{
                    borderRadius:
                      node.nodeType === 'decision'
                        ? WOBBLY.wobblyAlt
                        : node.nodeType === 'start' || node.nodeType === 'end'
                          ? WOBBLY.wobbly
                          : WOBBLY.wobblySm,
                    background: bg,
                    boxShadow: isActive ? '3px 3px 0px 0px #2d2d2d' : '2px 2px 0px 0px #2d2d2d',
                  }}
                >
                  <span className="font-bold text-base">
                    {node.step}. {node.title}
                  </span>
                  {isActive && (
                    <span className="text-xs font-bold px-2 py-0.5 bg-white border border-[#2d2d2d] shrink-0" style={{ borderRadius: WOBBLY.wobblySm }}>
                      Aktif
                    </span>
                  )}
                </button>

                {/* Loop note for Step 5 and Step 8 */}
                {node.step === 5 && (
                  <div className="w-full px-3 py-1.5 text-xs bg-[#FFFEF3] border-2 border-dashed border-[#EF3D8B]" style={{ borderRadius: WOBBLY.wobblySm }}>
                    ↺ Jika <strong>TIDAK</strong>: Perlu Revisi Jadwal → kembali ke Langkah 4
                  </div>
                )}
                {node.step === 8 && (
                  <div className="w-full px-3 py-1.5 text-xs bg-[#FFFEF3] border-2 border-dashed border-[#EF3D8B]" style={{ borderRadius: WOBBLY.wobblySm }}>
                    ↺ Jika <strong>TIDAK</strong>: Perlu Revisi Konten → Unggah Ulang → kembali ke Langkah 7
                  </div>
                )}

                {idx < WORKFLOW_STEPS.length - 1 && (
                  <span aria-hidden="true" className="text-lg leading-none text-[#2d2d2d]">
                    ⇣
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    );
  }

  // Tablet & Desktop: True 2-row hand-drawn flowchart with both revision loops clearly visible
  const row1 = WORKFLOW_STEPS.slice(0, 6); // Steps 1..6
  const row2 = WORKFLOW_STEPS.slice(6, 11); // Steps 7..11

  const renderBox = (node: (typeof WORKFLOW_STEPS)[number]) => {
    const isActive = node.step === activeStep;
    const isDecision = node.nodeType === 'decision';
    const isTerminal = node.nodeType === 'start' || node.nodeType === 'end';
    const bg = getNodeBg(node.nodeType, isActive, node.step < activeStep);

    return (
      <button
        key={node.step}
        type="button"
        onClick={() => onStepClick?.(node.step)}
        title={node.description}
        className={`relative min-h-[64px] px-2.5 py-2 text-center border-2 border-[#2d2d2d] flex flex-col items-center justify-center gap-0.5 cursor-pointer sketch-pressable ${
          isActive ? 'ring-4 ring-[#EF3D8B]/40 scale-[1.03]' : ''
        }`}
        style={{
          borderRadius: isTerminal
            ? WOBBLY.wobbly
            : isDecision
              ? WOBBLY.wobblyAlt
              : WOBBLY.wobblySm,
          background: bg,
          boxShadow: isActive ? '4px 4px 0px 0px #2d2d2d' : '2px 2px 0px 0px #2d2d2d',
        }}
      >
        {isActive && (
          <span
            className="absolute -top-2.5 right-1 px-1.5 py-0 text-[11px] font-bold bg-white border border-[#2d2d2d]"
            style={{ borderRadius: WOBBLY.wobblySm }}
          >
            Aktif
          </span>
        )}
        <span className="text-xs font-bold tabular-nums">
          {isDecision ? `◇ ${node.step}` : `${node.step}.`}
        </span>
        <span className="text-sm font-bold leading-tight">{node.shortTitle}</span>
      </button>
    );
  };

  return (
    <div
      className="p-5 bg-white border-2 border-[#2d2d2d]"
      style={{ borderRadius: WOBBLY.wobblyMd, boxShadow: '4px 4px 0px 0px #2d2d2d' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-xl md:text-2xl leading-tight">Diagram Alur Kerja Kehumasan</h3>
          {campaignName && (
            <p className="text-sm text-[#2d2d2d]/75">
              Kampanye disorot: <strong>{campaignName}</strong> (Langkah {activeStep} dari 11)
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="px-2 py-0.5 border border-[#2d2d2d]" style={{ background: GRADIENTS.green, borderRadius: WOBBLY.wobblySm }}>
            Mulai/Selesai
          </span>
          <span className="px-2 py-0.5 border border-[#2d2d2d]" style={{ background: GRADIENTS.pink, borderRadius: WOBBLY.wobblySm }}>
            Proses
          </span>
          <span className="px-2 py-0.5 border border-[#2d2d2d]" style={{ background: GRADIENTS.yellow, borderRadius: WOBBLY.wobblySm }}>
            ◇ Keputusan
          </span>
          <span className="px-2 py-0.5 border border-[#2d2d2d]" style={{ background: GRADIENTS.blue, borderRadius: WOBBLY.wobblySm }}>
            Input/Output
          </span>
        </div>
      </div>

      {/* Row 1: Steps 1 -> 6 */}
      <div className="overflow-x-auto pb-2 sketch-scroll">
        <div className="min-w-[680px]">
          {/* Loop 1 annotation above Steps 4-5 */}
          <div className="grid grid-cols-6 gap-2 mb-1.5">
            <div className="col-start-4 col-span-2 flex flex-col items-center">
              <div
                className="px-2.5 py-0.5 text-xs bg-[#FFFEF3] border-2 border-dashed border-[#EF3D8B] text-center"
                style={{ borderRadius: WOBBLY.wobblySm }}
              >
                ↺ Tidak Disetujui: Revisi Jadwal ➜ Langkah 4
              </div>
              <svg className="w-40 h-4" viewBox="0 0 160 16" aria-hidden="true">
                <path
                  d="M 125 14 C 125 3, 35 3, 35 14"
                  fill="none"
                  stroke="#EF3D8B"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <polygon points="31,10 35,15 39,10" fill="#EF3D8B" />
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-3 items-center relative">
            {row1.map((node, i) => (
              <div key={node.step} className="relative flex items-center">
                <div className="flex-1">{renderBox(node)}</div>
                {i < row1.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="ml-1 text-base font-bold text-[#2d2d2d] shrink-0"
                  >
                    ⇢
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Connector down from Step 6 to Step 7 */}
          <div className="flex justify-end pr-8 my-1" aria-hidden="true">
            <div className="flex flex-col items-center text-sm text-[#2d2d2d]">
              <span>┆</span>
              <span>⇣ Lanjut Pantau</span>
            </div>
          </div>

          {/* Row 2: Steps 7 -> 11 */}
          <div className="grid grid-cols-5 gap-3 items-center">
            {row2.map((node, i) => (
              <div key={node.step} className="relative flex items-center">
                <div className="flex-1">{renderBox(node)}</div>
                {i < row2.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="ml-1 text-base font-bold text-[#2d2d2d] shrink-0"
                  >
                    ⇢
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Loop 2 annotation below Steps 7-8 */}
          <div className="grid grid-cols-5 gap-2 mt-1.5">
            <div className="col-start-1 col-span-2 flex flex-col items-center">
              <svg className="w-44 h-4" viewBox="0 0 180 16" aria-hidden="true">
                <path
                  d="M 135 2 C 135 13, 45 13, 45 2"
                  fill="none"
                  stroke="#EF3D8B"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <polygon points="41,6 45,1 49,6" fill="#EF3D8B" />
              </svg>
              <div
                className="px-2.5 py-0.5 text-xs bg-[#FFFEF3] border-2 border-dashed border-[#EF3D8B] text-center"
                style={{ borderRadius: WOBBLY.wobblySm }}
              >
                ↺ Target Belum Tercapai: Revisi Konten & Unggah Ulang ➜ Langkah 7
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
