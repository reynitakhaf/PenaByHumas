import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import {
  DAYS_SHORT,
  GRADIENTS,
  PLATFORMS,
  PLATFORM_SHORT,
  STATUS_META,
  WOBBLY,
} from '../config/tokens';
import { useBreakpoint } from '../hooks/useBreakpoint';
import {
  Campaign,
  ContentItem,
  ContentStatus,
  Platform,
  UserRole,
} from '../types/penahumas';
import {
  addDays,
  formatTanggalLengkap,
  formatTanggalSingkat,
  getMonthGridDates,
  getStartOfWeekMonday,
  isDueToPublish,
  isTimeInGoldenHours,
  toISODate,
} from '../utils/workflow';
import { EmptyState } from '../components/ui/EmptyState';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { StatusBadge } from '../components/ui/StatusBadge';

type CalendarViewMode = 'day' | 'week' | 'month';

interface CalendarPageProps {
  campaigns: Campaign[];
  role: UserRole;
  searchQuery: string;
  onOpenContent: (
    campaign: Campaign,
    content: ContentItem,
    mode?: 'view' | 'reschedule'
  ) => void;
  onRescheduleDate: (campaignId: string, contentId: string, newDate: string) => void;
  onQuickAddContent: () => void;
}

const BULAN_NAMA = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const CalendarPage: React.FC<CalendarPageProps> = ({
  campaigns,
  role,
  searchQuery,
  onOpenContent,
  onRescheduleDate,
  onQuickAddContent,
}) => {
  const { isMobile, isTablet, isDesktop } = useBreakpoint();

  const defaultMode: CalendarViewMode = isMobile ? 'day' : isTablet ? 'week' : 'month';
  const [viewMode, setViewMode] = useState<CalendarViewMode>(defaultMode);

  // Update default when crossing breakpoints initially
  useEffect(() => {
    setViewMode(isMobile ? 'day' : isTablet ? 'week' : 'month');
  }, [isMobile, isTablet]);

  const today = toISODate(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [filterPlatform, setFilterPlatform] = useState<Platform | 'Semua'>('Semua');
  const [filterStatus, setFilterStatus] = useState<ContentStatus | 'Semua'>('Semua');
  const [draggedItem, setDraggedItem] = useState<{
    campaignId: string;
    contentId: string;
  } | null>(null);
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);

  const allEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list: { campaign: Campaign; content: ContentItem; isGolden: boolean }[] = [];
    campaigns.forEach((camp) => {
      camp.contents.forEach((c) => {
        if (filterPlatform !== 'Semua' && c.platform !== filterPlatform) return;
        if (filterStatus !== 'Semua' && c.status !== filterStatus) return;
        if (
          q &&
          !c.title.toLowerCase().includes(q) &&
          !camp.name.toLowerCase().includes(q)
        ) {
          return;
        }
        const g = isTimeInGoldenHours(c.scheduledTime, camp.heatmapData[c.platform]);
        list.push({ campaign: camp, content: c, isGolden: g.isGolden });
      });
    });
    return list.sort((a, b) => a.content.scheduledTime.localeCompare(b.content.scheduledTime));
  }, [campaigns, filterPlatform, filterStatus, searchQuery]);

  const entriesByDate = useMemo(() => {
    const map: Record<string, typeof allEntries> = {};
    allEntries.forEach((entry) => {
      const d = entry.content.scheduledDate;
      if (!map[d]) map[d] = [];
      map[d].push(entry);
    });
    return map;
  }, [allEntries]);

  const weekStart = getStartOfWeekMonday(selectedDate);
  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const selectedDateObj = new Date(`${selectedDate}T00:00:00`);
  const monthGrid = getMonthGridDates(
    selectedDateObj.getFullYear(),
    selectedDateObj.getMonth()
  );

  const navigateDate = (dir: -1 | 1) => {
    if (viewMode === 'day') {
      setSelectedDate(addDays(selectedDate, dir));
    } else if (viewMode === 'week') {
      setSelectedDate(addDays(selectedDate, dir * 7));
    } else {
      const d = new Date(selectedDateObj);
      d.setMonth(d.getMonth() + dir);
      setSelectedDate(toISODate(d));
    }
  };

  const renderStickyNoteCard = (
    entry: (typeof allEntries)[number],
    compact = false
  ) => {
    const { campaign, content, isGolden } = entry;
    const meta = STATUS_META[content.status];
    const canDrag = isDesktop && role === 'staf' && content.status !== 'Selesai';
    const due = isDueToPublish(content);

    return (
      <div
        key={content.id}
        draggable={canDrag}
        onDragStart={() => {
          if (canDrag) {
            setDraggedItem({ campaignId: campaign.id, contentId: content.id });
          }
        }}
        onDragEnd={() => {
          setDraggedItem(null);
          setDragOverDate(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onOpenContent(campaign, content, 'view');
        }}
        className={`p-2 md:p-2.5 border-2 border-[#2d2d2d] text-left cursor-pointer sketch-pressable ${
          meta.borderStyle === 'dashed' ? 'border-dashed' : 'border-solid'
        } ${canDrag ? 'cursor-grab active:cursor-grabbing' : ''}`}
        style={{
          borderRadius: WOBBLY.wobblySm,
          background: meta.background,
          boxShadow: '2px 2px 0px 0px #2d2d2d',
        }}
      >
        <div className="flex items-center justify-between gap-1 text-xs font-bold tabular-nums">
          <span>
            {content.scheduledTime} · {PLATFORM_SHORT[content.platform]}
          </span>
          {!isGolden && (
            <span title="Di luar Jam Emas" className="text-[#2d2d2d]">
              ⚠
            </span>
          )}
        </div>
        <div className={`font-bold leading-snug mt-0.5 ${compact ? 'text-xs line-clamp-2' : 'text-base'}`}>
          {content.title}
        </div>
        {due && (
          <div className="mt-1 text-[11px] font-bold bg-white/90 px-1.5 py-0.5 border border-[#2d2d2d] inline-block" style={{ borderRadius: WOBBLY.wobblySm }}>
            ⏰ Waktunya Terbit!
          </div>
        )}
        {!compact && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <StatusBadge status={content.status} />
            {role === 'staf' &&
              (content.status === 'Draft' ||
                content.status === 'Perlu Revisi Jadwal' ||
                content.status === 'Terjadwal') && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenContent(campaign, content, 'reschedule');
                  }}
                  className="min-h-[40px] px-2.5 py-1 text-xs font-bold bg-white border-2 border-[#2d2d2d] inline-flex items-center gap-1 cursor-pointer"
                  style={{ borderRadius: WOBBLY.wobblySm }}
                >
                  <CalendarClock className="w-3.5 h-3.5" strokeWidth={2.6} />
                  <span>Pindah Jadwal</span>
                </button>
              )}
          </div>
        )}
      </div>
    );
  };

  const selectedDayEntries = entriesByDate[selectedDate] || [];

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3.8vw, 2.75rem)' }} className="leading-tight">
            Kalender Konten
          </h1>
          <p className="text-base text-[#2d2d2d]/80">
            {isDesktop
              ? 'Tarik & lepas sticky note antar tanggal untuk memindah jadwal, atau klik untuk kelola.'
              : 'Pilih hari dan ketuk "Pindah Jadwal" untuk mengatur ulang tanggal & jam tayang.'}
          </p>
        </div>

        {role === 'staf' && (
          <SketchButton
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4" strokeWidth={2.8} />}
            onClick={onQuickAddContent}
          >
            Susun Konten Baru
          </SketchButton>
        )}
      </div>

      {/* Controls Bar: View Switcher + Filters + Date Nav */}
      <SketchCard>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Date navigation */}
          <div className="flex items-center justify-between sm:justify-start gap-2">
            <button
              type="button"
              onClick={() => navigateDate(-1)}
              aria-label="Periode sebelumnya"
              className="min-w-[48px] min-h-[48px] flex items-center justify-center bg-white border-2 border-[#2d2d2d] cursor-pointer sketch-pressable"
              style={{ borderRadius: WOBBLY.wobblyCircle, boxShadow: '2px 2px 0px 0px #2d2d2d' }}
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2.8} />
            </button>
            <div className="font-heading text-lg md:text-xl px-2 text-center min-w-[170px]">
              {viewMode === 'month'
                ? `${BULAN_NAMA[selectedDateObj.getMonth()]} ${selectedDateObj.getFullYear()}`
                : viewMode === 'week'
                  ? `${formatTanggalSingkat(weekDates[0])} – ${formatTanggalSingkat(weekDates[6])}`
                  : formatTanggalLengkap(selectedDate)}
            </div>
            <button
              type="button"
              onClick={() => navigateDate(1)}
              aria-label="Periode berikutnya"
              className="min-w-[48px] min-h-[48px] flex items-center justify-center bg-white border-2 border-[#2d2d2d] cursor-pointer sketch-pressable"
              style={{ borderRadius: WOBBLY.wobblyCircle, boxShadow: '2px 2px 0px 0px #2d2d2d' }}
            >
              <ChevronRight className="w-5 h-5" strokeWidth={2.8} />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(today)}
              className="min-h-[44px] px-3 py-1 text-sm font-bold border-2 border-[#2d2d2d] cursor-pointer"
              style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.yellow }}
            >
              Hari Ini
            </button>
          </div>

          {/* View Mode + Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 p-1 bg-[#FFFEF3] border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
              {(
                [
                  ['day', 'Hari'],
                  ['week', 'Minggu'],
                  ['month', 'Bulan'],
                ] as [CalendarViewMode, string][]
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setViewMode(m)}
                  className={`min-h-[40px] px-3 py-1 text-sm cursor-pointer ${
                    viewMode === m ? 'font-bold border-2 border-[#2d2d2d]' : ''
                  }`}
                  style={{
                    borderRadius: WOBBLY.wobblySm,
                    background: viewMode === m ? GRADIENTS.pink : 'transparent',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter platform"
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value as Platform | 'Semua')}
              className="min-h-[44px] px-3 py-1.5 text-sm bg-white border-2 border-[#2d2d2d] cursor-pointer"
              style={{ borderRadius: WOBBLY.wobblySm }}
            >
              <option value="Semua">Semua Platform</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as ContentStatus | 'Semua')}
              className="min-h-[44px] px-3 py-1.5 text-sm bg-white border-2 border-[#2d2d2d] cursor-pointer"
              style={{ borderRadius: WOBBLY.wobblySm }}
            >
              <option value="Semua">Semua Status</option>
              {Object.keys(STATUS_META).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </SketchCard>

      {/* VIEW: DAY / AGENDA (Default on Mobile) */}
      {viewMode === 'day' && (
        <div className="flex flex-col gap-4">
          {/* Swipeable Week Strip */}
          <div className="overflow-x-auto sketch-scroll pb-1">
            <div className="grid grid-cols-7 gap-2 min-w-[440px]">
              {weekDates.map((d, idx) => {
                const count = (entriesByDate[d] || []).length;
                const active = d === selectedDate;
                const dayNum = Number(d.split('-')[2]);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDate(d)}
                    className="min-h-[64px] p-2 border-2 border-[#2d2d2d] flex flex-col items-center justify-center cursor-pointer"
                    style={{
                      borderRadius: WOBBLY.wobblySm,
                      background: active ? GRADIENTS.pink : d === today ? GRADIENTS.yellow : '#FFFFFF',
                      boxShadow: active ? '3px 3px 0px 0px #2d2d2d' : 'none',
                    }}
                  >
                    <span className="text-xs">{DAYS_SHORT[idx]}</span>
                    <span className="font-heading text-lg tabular-nums">{dayNum}</span>
                    {count > 0 && (
                      <span className="text-[11px] font-bold tabular-nums">{count} konten</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Day Agenda List */}
          {selectedDayEntries.length === 0 ? (
            <EmptyState
              emoji="📅"
              title="Tanggal ini masih kosong"
              description={`Belum ada konten yang dijadwalkan pada ${formatTanggalLengkap(selectedDate)}.`}
              actionLabel={role === 'staf' ? 'Susun Konten Baru' : undefined}
              onAction={role === 'staf' ? onQuickAddContent : undefined}
            />
          ) : (
            <div className="flex flex-col gap-3">
              {selectedDayEntries.map((entry) => renderStickyNoteCard(entry, false))}
            </div>
          )}
        </div>
      )}

      {/* VIEW: WEEK (Default on Tablet) */}
      {viewMode === 'week' && (
        <div className="overflow-x-auto sketch-scroll pb-2">
          <div className="grid grid-cols-7 gap-3 min-w-[840px]">
            {weekDates.map((d, idx) => {
              const items = entriesByDate[d] || [];
              const isToday = d === today;
              const isDropTarget = dragOverDate === d;
              return (
                <div
                  key={d}
                  onDragOver={(e) => {
                    if (isDesktop && draggedItem) {
                      e.preventDefault();
                      setDragOverDate(d);
                    }
                  }}
                  onDragLeave={() => setDragOverDate(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedItem) {
                      onRescheduleDate(draggedItem.campaignId, draggedItem.contentId, d);
                      setDraggedItem(null);
                      setDragOverDate(null);
                    }
                  }}
                  className={`min-h-[260px] p-2.5 border-2 border-[#2d2d2d] flex flex-col gap-2 ${
                    isDropTarget ? 'ring-4 ring-[#EF3D8B]/50' : ''
                  }`}
                  style={{
                    borderRadius: WOBBLY.wobblySm,
                    background: isToday ? '#FFFEF3' : '#FFFFFF',
                    boxShadow: '3px 3px 0px 0px #2d2d2d',
                  }}
                >
                  <div
                    className="pb-1.5 border-b-2 border-dashed border-[#2d2d2d]/40 flex items-center justify-between"
                  >
                    <span className="font-heading text-base">
                      {DAYS_SHORT[idx]} {Number(d.split('-')[2])}
                    </span>
                    {isToday && (
                      <span className="text-xs font-bold px-1.5 bg-[#FFE26F] border border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
                        Hari Ini
                      </span>
                    )}
                  </div>
                  {items.length === 0 ? (
                    <div className="text-xs text-[#2d2d2d]/45 italic py-4 text-center">
                      Kosong
                    </div>
                  ) : (
                    items.map((entry) => renderStickyNoteCard(entry, true))
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW: MONTH (Default on Desktop with Side Detail Panel) */}
      {viewMode === 'month' && (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5 items-start">
          <div className="overflow-x-auto sketch-scroll pb-2">
            <div className="min-w-[680px]">
              {/* Day headers */}
              <div className="grid grid-cols-7 gap-2 mb-2">
                {DAYS_SHORT.map((d) => (
                  <div
                    key={d}
                    className="py-1.5 text-center font-heading text-base border-2 border-[#2d2d2d] bg-[#FFFEF3]"
                    style={{ borderRadius: WOBBLY.wobblySm }}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* 42 day cells */}
              <div className="grid grid-cols-7 gap-2">
                {monthGrid.map((cell) => {
                  const items = entriesByDate[cell.date] || [];
                  const isSelected = cell.date === selectedDate;
                  const isToday = cell.date === today;
                  const isDropTarget = dragOverDate === cell.date;
                  return (
                    <div
                      key={cell.date}
                      onClick={() => setSelectedDate(cell.date)}
                      onDragOver={(e) => {
                        if (isDesktop && draggedItem) {
                          e.preventDefault();
                          setDragOverDate(cell.date);
                        }
                      }}
                      onDragLeave={() => setDragOverDate(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedItem) {
                          onRescheduleDate(
                            draggedItem.campaignId,
                            draggedItem.contentId,
                            cell.date
                          );
                          setDraggedItem(null);
                          setDragOverDate(null);
                        }
                      }}
                      className={`min-h-[112px] p-1.5 border-2 border-[#2d2d2d] flex flex-col gap-1 cursor-pointer transition-colors ${
                        !cell.inMonth ? 'opacity-45 bg-[#FFFEF3]' : 'bg-white'
                      } ${isSelected ? 'ring-4 ring-[#61D0F0]/50' : ''} ${
                        isDropTarget ? 'ring-4 ring-[#EF3D8B]/60 bg-[#FFFEF3]' : ''
                      }`}
                      style={{
                        borderRadius: WOBBLY.wobblySm,
                      }}
                    >
                      <div className="flex items-center justify-between px-1">
                        <span
                          className={`text-sm font-bold tabular-nums px-1.5 ${
                            isToday ? 'bg-[#FFE26F] border border-[#2d2d2d]' : ''
                          }`}
                          style={{ borderRadius: isToday ? WOBBLY.wobblyCircle : undefined }}
                        >
                          {Number(cell.date.split('-')[2])}
                        </span>
                        {items.length > 0 && (
                          <span className="text-[11px] text-[#2d2d2d]/70 tabular-nums">
                            {items.length}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        {items.slice(0, 2).map((entry) => renderStickyNoteCard(entry, true))}
                        {items.length > 2 && (
                          <span className="text-[11px] font-bold text-center text-[#EF3D8B]">
                            +{items.length - 2} lagi
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Desktop Side Detail Panel for Selected Day */}
          <SketchCard
            variant="yellow"
            decoration="tack-pink"
            stickyLabel={formatTanggalLengkap(selectedDate)}
          >
            {selectedDayEntries.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-base text-[#2d2d2d]/80 mb-3">
                  Belum ada konten di tanggal ini.
                </p>
                {role === 'staf' && (
                  <SketchButton variant="primary" size="sm" onClick={onQuickAddContent}>
                    Tambah Konten
                  </SketchButton>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {selectedDayEntries.map((entry) => (
                  <div key={entry.content.id} className="flex flex-col gap-1">
                    {renderStickyNoteCard(entry, false)}
                    {!entry.isGolden && (
                      <div className="text-xs text-[#2d2d2d] flex items-center gap-1 px-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-[#EF3D8B]" strokeWidth={2.8} />
                        <span>Jadwal di luar Jam Emas {entry.content.platform}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </SketchCard>
        </div>
      )}
    </div>
  );
};
