import React, { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { DAYS_FULL, DAYS_SHORT, GRADIENTS, PLATFORMS, WOBBLY } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { HeatmapMatrix, Platform, PlatformHeatmapMap } from '../../types/penahumas';
import { calculateGoldenHours, formatHour } from '../../utils/workflow';

interface HeatmapSketchProps {
  heatmapData: PlatformHeatmapMap;
  selectedPlatform: Platform;
  onSelectPlatform: (p: Platform) => void;
  onUpdateCell?: (platform: Platform, day: number, hour: number, value: number) => void;
  readOnly?: boolean;
}

const TIME_BLOCKS = [
  { label: 'Dini Hari (00–05)', hours: [0, 1, 2, 3, 4, 5] },
  { label: 'Pagi (06–11)', hours: [6, 7, 8, 9, 10, 11] },
  { label: 'Siang (12–17)', hours: [12, 13, 14, 15, 16, 17] },
  { label: 'Malam (18–23)', hours: [18, 19, 20, 21, 22, 23] },
];

function getCellBackground(intensity: number): string {
  // White #FFFFFF to Pink #EF3D8B interpolation
  const t = Math.max(0, Math.min(1, intensity / 100));
  const r = Math.round(255 + (239 - 255) * t);
  const g = Math.round(255 + (61 - 255) * t);
  const b = Math.round(255 + (139 - 255) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

export const HeatmapSketch: React.FC<HeatmapSketchProps> = ({
  heatmapData,
  selectedPlatform,
  onSelectPlatform,
  onUpdateCell,
  readOnly = false,
}) => {
  const { isMobile } = useBreakpoint();
  const [selectedCell, setSelectedCell] = useState<{
    day: number;
    hour: number;
    value: number;
  } | null>(null);
  const [mobileMode, setMobileMode] = useState<'blocks' | 'scroll'>('blocks');

  const matrix: HeatmapMatrix = useMemo(
    () =>
      heatmapData[selectedPlatform] ||
      Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 20)),
    [heatmapData, selectedPlatform]
  );

  const goldenHours = useMemo(() => calculateGoldenHours(matrix), [matrix]);

  const handleCellTap = (day: number, hour: number, value: number) => {
    setSelectedCell({ day, hour, value });
  };

  return (
    <div
      className="p-4 md:p-5 bg-white border-2 border-[#2d2d2d]"
      style={{ borderRadius: WOBBLY.wobblyMd, boxShadow: '4px 4px 0px 0px #2d2d2d' }}
    >
      {/* Platform Tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {PLATFORMS.map((p) => {
          const active = p === selectedPlatform;
          return (
            <button
              key={p}
              type="button"
              onClick={() => {
                onSelectPlatform(p);
                setSelectedCell(null);
              }}
              className="min-h-[44px] px-3 py-1.5 text-sm md:text-base border-2 border-[#2d2d2d] cursor-pointer sketch-pressable whitespace-nowrap shrink-0"
              style={{
                borderRadius: WOBBLY.wobblySm,
                background: active ? GRADIENTS.pink : '#FFFFFF',
                boxShadow: active ? '2px 2px 0px 0px #2d2d2d' : 'none',
                fontWeight: active ? 700 : 400,
              }}
            >
              {p}
            </button>
          );
        })}
      </div>

      {/* Golden Hour Recommendation Callout */}
      <div
        className="mb-4 p-3 md:p-4 border-2 border-[#2d2d2d] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.yellow }}
      >
        <div className="flex items-start gap-2.5">
          <span
            className="w-9 h-9 flex items-center justify-center bg-white border-2 border-[#2d2d2d] shrink-0"
            style={{ borderRadius: WOBBLY.wobblyCircle }}
          >
            <Sparkles className="w-5 h-5 text-[#EF3D8B]" strokeWidth={2.5} />
          </span>
          <div>
            <div className="font-heading text-base md:text-lg leading-tight">
              Rekomendasi Jam Emas ({selectedPlatform})
            </div>
            <p className="text-sm md:text-base">
              Audiens paling aktif pukul:{' '}
              <strong className="tabular-nums">
                {goldenHours.map((h) => formatHour(h)).join(', ')}
              </strong>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs self-end sm:self-center">
          <span>Sepi</span>
          <span
            className="w-16 h-4 border-2 border-[#2d2d2d]"
            style={{
              background: 'linear-gradient(to right, #FFFFFF, #EF3D8B)',
              borderRadius: WOBBLY.wobblySm,
            }}
          />
          <span>Ramai</span>
        </div>
      </div>

      {/* Mobile mode toggle */}
      {isMobile && (
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-sm text-[#2d2d2d]/80">Tampilan matriks:</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setMobileMode('blocks')}
              className="min-h-[40px] px-3 py-1 text-sm border-2 border-[#2d2d2d] cursor-pointer"
              style={{
                borderRadius: WOBBLY.wobblySm,
                background: mobileMode === 'blocks' ? GRADIENTS.blue : '#FFFFFF',
              }}
            >
              Blok Waktu
            </button>
            <button
              type="button"
              onClick={() => setMobileMode('scroll')}
              className="min-h-[40px] px-3 py-1 text-sm border-2 border-[#2d2d2d] cursor-pointer"
              style={{
                borderRadius: WOBBLY.wobblySm,
                background: mobileMode === 'scroll' ? GRADIENTS.blue : '#FFFFFF',
              }}
            >
              24 Jam
            </button>
          </div>
        </div>
      )}

      {/* Heatmap Matrix */}
      {isMobile && mobileMode === 'blocks' ? (
        <div className="overflow-x-auto sketch-scroll pb-2">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-white py-2 pr-2 text-left font-heading border-b-2 border-[#2d2d2d]">
                  Hari
                </th>
                {TIME_BLOCKS.map((blk) => (
                  <th
                    key={blk.label}
                    className="py-2 px-1 text-center font-heading text-xs border-b-2 border-[#2d2d2d]"
                  >
                    {blk.label.split(' ')[0]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAYS_SHORT.map((dayName, dayIdx) => (
                <tr key={dayName}>
                  <td className="sticky left-0 z-10 bg-white py-1.5 pr-2 font-bold border-b border-dashed border-[#2d2d2d]/30">
                    {dayName}
                  </td>
                  {TIME_BLOCKS.map((blk, bIdx) => {
                    const avg = Math.round(
                      blk.hours.reduce((s, h) => s + (matrix[dayIdx]?.[h] ?? 0), 0) /
                        blk.hours.length
                    );
                    const repHour = blk.hours[2];
                    return (
                      <td key={bIdx} className="p-1 border-b border-dashed border-[#2d2d2d]/30">
                        <button
                          type="button"
                          onClick={() => handleCellTap(dayIdx, repHour, avg)}
                          className="w-full min-h-[44px] border-2 border-[#2d2d2d] text-xs font-bold tabular-nums cursor-pointer"
                          style={{
                            borderRadius: WOBBLY.wobblySm,
                            backgroundColor: getCellBackground(avg),
                          }}
                        >
                          {avg}%
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto sketch-scroll pb-2">
          <div className="min-w-[660px]">
            {/* Hour Header */}
            <div className="grid grid-cols-[64px_repeat(24,minmax(22px,1fr))] gap-1 mb-1">
              <div className="sticky left-0 z-10 bg-white text-xs font-bold py-1">Hari/Jam</div>
              {Array.from({ length: 24 }, (_, h) => {
                const isGolden = goldenHours.includes(h);
                return (
                  <div
                    key={h}
                    className={`text-center text-[11px] tabular-nums py-1 ${
                      isGolden ? 'font-bold bg-[#FFE26F] border border-[#2d2d2d]' : ''
                    }`}
                    style={{ borderRadius: isGolden ? WOBBLY.wobblySm : undefined }}
                    title={isGolden ? 'Jam Emas' : undefined}
                  >
                    {String(h).padStart(2, '0')}
                  </div>
                );
              })}
            </div>

            {/* Rows */}
            {DAYS_SHORT.map((dayName, dayIdx) => (
              <div
                key={dayName}
                className="grid grid-cols-[64px_repeat(24,minmax(22px,1fr))] gap-1 mb-1 items-center"
              >
                <div className="sticky left-0 z-10 bg-white text-sm font-bold pr-2 py-1">
                  {dayName}
                </div>
                {Array.from({ length: 24 }, (_, hour) => {
                  const val = matrix[dayIdx]?.[hour] ?? 0;
                  const isSelected =
                    selectedCell?.day === dayIdx && selectedCell?.hour === hour;
                  return (
                    <button
                      key={hour}
                      type="button"
                      onClick={() => handleCellTap(dayIdx, hour, val)}
                      title={`${DAYS_FULL[dayIdx]} ${formatHour(hour)}: ${val}% aktif`}
                      aria-label={`${DAYS_FULL[dayIdx]} jam ${formatHour(hour)} aktivitas ${val} persen`}
                      className={`h-7 md:h-8 border-[1.5px] border-[#2d2d2d] cursor-pointer transition-transform ${
                        isSelected ? 'ring-2 ring-[#61D0F0] scale-110 z-10' : ''
                      }`}
                      style={{
                        backgroundColor: getCellBackground(val),
                        borderRadius: '4px 9px 5px 8px / 7px 4px 8px 5px',
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected cell inspector & editor (touch-friendly, works without hover) */}
      <div className="mt-3 pt-3 border-t-2 border-dashed border-[#2d2d2d]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {selectedCell ? (
          <>
            <div className="text-base tabular-nums">
              Kotak dipilih:{' '}
              <strong>
                {DAYS_FULL[selectedCell.day]}, pukul {formatHour(selectedCell.hour)}
              </strong>{' '}
              — Intensitas audiens <strong>{selectedCell.value}%</strong>
            </div>
            {!readOnly && onUpdateCell && (
              <div className="flex items-center gap-2">
                <label htmlFor="heatmap-slider" className="text-sm shrink-0">
                  Ubah nilai:
                </label>
                <input
                  id="heatmap-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={selectedCell.value}
                  onChange={(e) => {
                    const nextVal = Number(e.target.value);
                    setSelectedCell({ ...selectedCell, value: nextVal });
                    onUpdateCell(selectedPlatform, selectedCell.day, selectedCell.hour, nextVal);
                  }}
                  className="w-32 accent-[#EF3D8B] cursor-pointer"
                />
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-[#2d2d2d]/75">
            Ketuk salah satu kotak pada peta panas untuk melihat detail intensitas jam aktif
            {!readOnly ? ' atau menyesuaikan datanya.' : '.'}
          </p>
        )}
      </div>
    </div>
  );
};
