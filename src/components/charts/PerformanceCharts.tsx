import React from 'react';
import { WOBBLY } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { ContentItem } from '../../types/penahumas';

interface PerformanceChartsProps {
  contents: ContentItem[];
  targetEr: number;
  targetReach: number;
}

export const PerformanceCharts: React.FC<PerformanceChartsProps> = ({
  contents,
  targetEr,
  targetReach,
}) => {
  const { isMobile } = useBreakpoint();
  const withMetrics = contents.filter((c) => c.metrics && c.metrics.reach > 0);

  if (withMetrics.length === 0) {
    return null;
  }

  const maxReach = Math.max(
    targetReach,
    ...withMetrics.map((c) => c.metrics?.reach ?? 0),
    1000
  );
  const maxEr = Math.max(
    targetEr * 1.3,
    ...withMetrics.map((c) => c.metrics?.engagementRate ?? 0),
    5
  );

  const svgWidth = 560;
  const svgHeight = 230;
  const padLeft = 48;
  const padRight = 20;
  const padTop = 24;
  const padBottom = 42;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const barStep = plotW / Math.max(withMetrics.length, 1);
  const barWidth = Math.min(54, barStep * 0.58);

  const targetReachY = padTop + plotH - (targetReach / maxReach) * plotH;
  const targetErY = padTop + plotH - (targetEr / maxEr) * plotH;

  // Line chart points for Engagement Rate
  const linePoints = withMetrics.map((c, idx) => {
    const x =
      withMetrics.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (withMetrics.length - 1)) * (plotW - 20) + 10;
    const er = c.metrics?.engagementRate ?? 0;
    const y = padTop + plotH - (er / maxEr) * plotH;
    return { x, y, er, title: c.title };
  });

  const linePath = linePoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Bar Chart: Jangkauan vs Target */}
      <div
        className="p-4 md:p-5 bg-white border-2 border-[#2d2d2d]"
        style={{ borderRadius: WOBBLY.wobblyMd, boxShadow: '4px 4px 0px 0px #2d2d2d' }}
      >
        <h3 className="text-xl mb-1">Grafik Batang: Jangkauan Konten</h3>
        <p className="text-sm text-[#2d2d2d]/75 mb-3 tabular-nums">
          Garis putus-putus = Target ({targetReach.toLocaleString('id-ID')})
        </p>

        <div className="flex flex-col lg:flex-row items-stretch gap-3">
          <div className="flex-1 min-w-0">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto max-w-full overflow-visible"
              role="img"
              aria-label="Grafik batang jangkauan konten"
            >
              <defs>
                <linearGradient id="barBlueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E0E8FA" />
                  <stop offset="100%" stopColor="#61D0F0" />
                </linearGradient>
                <linearGradient id="barGreenGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E8F7D0" />
                  <stop offset="100%" stopColor="#B5ED79" />
                </linearGradient>
              </defs>

              {/* Axes */}
              <line
                x1={padLeft}
                y1={padTop}
                x2={padLeft}
                y2={padTop + plotH}
                stroke="#2d2d2d"
                strokeWidth="2.5"
              />
              <line
                x1={padLeft}
                y1={padTop + plotH}
                x2={svgWidth - padRight}
                y2={padTop + plotH}
                stroke="#2d2d2d"
                strokeWidth="2.5"
              />

              {/* Y ticks */}
              {[0, 0.5, 1].map((ratio) => {
                const yVal = Math.round(maxReach * ratio);
                const yPos = padTop + plotH - ratio * plotH;
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft - 4}
                      y1={yPos}
                      x2={svgWidth - padRight}
                      y2={yPos}
                      stroke="#2d2d2d"
                      strokeOpacity="0.15"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padLeft - 8}
                      y={yPos + 4}
                      textAnchor="end"
                      fontSize="12"
                      fill="#2d2d2d"
                      fontFamily="Patrick Hand, cursive"
                    >
                      {yVal >= 1000 ? `${Math.round(yVal / 1000)}rb` : yVal}
                    </text>
                  </g>
                );
              })}

              {/* Target line */}
              <line
                x1={padLeft}
                y1={targetReachY}
                x2={svgWidth - padRight}
                y2={targetReachY}
                stroke="#EF3D8B"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />

              {/* Bars */}
              {withMetrics.map((c, idx) => {
                const reach = c.metrics?.reach ?? 0;
                const h = (reach / maxReach) * plotH;
                const x = padLeft + idx * barStep + (barStep - barWidth) / 2;
                const y = padTop + plotH - h;
                const met = reach >= targetReach;
                const shortLabel = isMobile ? `K${idx + 1}` : c.platform.slice(0, 6);
                return (
                  <g key={c.id}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={Math.max(4, h)}
                      rx="6"
                      fill={met ? 'url(#barGreenGrad)' : 'url(#barBlueGrad)'}
                      stroke="#2d2d2d"
                      strokeWidth="2.5"
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="bold"
                      fill="#2d2d2d"
                      fontFamily="Patrick Hand, cursive"
                    >
                      {(reach / 1000).toFixed(1)}rb
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y={padTop + plotH + 18}
                      textAnchor="middle"
                      fontSize="12"
                      fill="#2d2d2d"
                      fontFamily="Patrick Hand, cursive"
                    >
                      {shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend */}
          <div className="flex flex-row lg:flex-col flex-wrap gap-2 text-xs shrink-0 justify-start">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 border-2 border-[#2d2d2d] inline-block" style={{ background: 'linear-gradient(to bottom, #E8F7D0, #B5ED79)' }} />
              <span>≥ Target</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 border-2 border-[#2d2d2d] inline-block" style={{ background: 'linear-gradient(to bottom, #E0E8FA, #61D0F0)' }} />
              <span>&lt; Target</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed border-[#EF3D8B] inline-block" />
              <span>Target KPI</span>
            </div>
          </div>
        </div>
      </div>

      {/* Line Chart: Tren Engagement Rate (%) */}
      <div
        className="p-4 md:p-5 bg-white border-2 border-[#2d2d2d]"
        style={{ borderRadius: WOBBLY.wobblyMd, boxShadow: '4px 4px 0px 0px #2d2d2d' }}
      >
        <h3 className="text-xl mb-1">Grafik Garis: Engagement Rate (%)</h3>
        <p className="text-sm text-[#2d2d2d]/75 mb-3 tabular-nums">
          Garis kuning/pink = Target ER ({targetEr}%)
        </p>

        <div className="flex flex-col lg:flex-row items-stretch gap-3">
          <div className="flex-1 min-w-0">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto max-w-full overflow-visible"
              role="img"
              aria-label="Grafik garis engagement rate"
            >
              <defs>
                <linearGradient id="areaPinkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EF3D8B" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
                </linearGradient>
              </defs>

              <line
                x1={padLeft}
                y1={padTop}
                x2={padLeft}
                y2={padTop + plotH}
                stroke="#2d2d2d"
                strokeWidth="2.5"
              />
              <line
                x1={padLeft}
                y1={padTop + plotH}
                x2={svgWidth - padRight}
                y2={padTop + plotH}
                stroke="#2d2d2d"
                strokeWidth="2.5"
              />

              {[0, 0.5, 1].map((ratio) => {
                const yVal = (maxEr * ratio).toFixed(1);
                const yPos = padTop + plotH - ratio * plotH;
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft - 4}
                      y1={yPos}
                      x2={svgWidth - padRight}
                      y2={yPos}
                      stroke="#2d2d2d"
                      strokeOpacity="0.15"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padLeft - 8}
                      y={yPos + 4}
                      textAnchor="end"
                      fontSize="12"
                      fill="#2d2d2d"
                      fontFamily="Patrick Hand, cursive"
                    >
                      {yVal}%
                    </text>
                  </g>
                );
              })}

              {/* Target ER dashed line */}
              <line
                x1={padLeft}
                y1={targetErY}
                x2={svgWidth - padRight}
                y2={targetErY}
                stroke="#2d2d2d"
                strokeWidth="2"
                strokeDasharray="6 4"
              />

              {/* Area fill if >1 point */}
              {linePoints.length > 1 && (
                <path
                  d={`${linePath} L ${linePoints[linePoints.length - 1].x} ${
                    padTop + plotH
                  } L ${linePoints[0].x} ${padTop + plotH} Z`}
                  fill="url(#areaPinkGrad)"
                />
              )}

              {/* Line */}
              {linePoints.length > 1 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#EF3D8B"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Data dots */}
              {linePoints.map((pt, idx) => (
                <g key={idx}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="6"
                    fill={pt.er >= targetEr ? '#B5ED79' : '#FFE26F'}
                    stroke="#2d2d2d"
                    strokeWidth="2.5"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#2d2d2d"
                    fontFamily="Patrick Hand, cursive"
                  >
                    {pt.er}%
                  </text>
                  <text
                    x={pt.x}
                    y={padTop + plotH + 18}
                    textAnchor="middle"
                    fontSize="12"
                    fill="#2d2d2d"
                    fontFamily="Patrick Hand, cursive"
                  >
                    {isMobile ? `K${idx + 1}` : `Konten ${idx + 1}`}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="flex flex-row lg:flex-col flex-wrap gap-2 text-xs shrink-0 justify-start">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full border-2 border-[#2d2d2d] bg-[#B5ED79] inline-block" />
              <span>Tercapai</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full border-2 border-[#2d2d2d] bg-[#FFE26F] inline-block" />
              <span>Perlu Revisi</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
