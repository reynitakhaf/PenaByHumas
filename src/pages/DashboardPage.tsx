import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  Clock,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { GRADIENTS, WOBBLY } from '../config/tokens';
import { useBreakpoint } from '../hooks/useBreakpoint';
import {
  AppNotification,
  Campaign,
  ContentItem,
  NavPage,
  UserRole,
} from '../types/penahumas';
import {
  addDays,
  formatTanggalSingkat,
  getCampaignAverageKpi,
  isDueToPublish,
  toISODate,
} from '../utils/workflow';
import { FlowchartMini } from '../components/charts/FlowchartMini';
import { EmptyState } from '../components/ui/EmptyState';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { StatusBadge } from '../components/ui/StatusBadge';

interface DashboardPageProps {
  campaigns: Campaign[];
  role: UserRole;
  notifications: AppNotification[];
  onNavigate: (page: NavPage) => void;
  onSelectCampaign: (campaignId: string, step?: number) => void;
  onOpenContent: (campaign: Campaign, content: ContentItem) => void;
  onNewCampaign: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  campaigns,
  role,
  notifications,
  onNavigate,
  onSelectCampaign,
  onOpenContent,
  onNewCampaign,
}) => {
  const { isDesktop } = useBreakpoint();
  const activeCampaigns = useMemo(
    () => campaigns.filter((c) => c.currentStep < 11),
    [campaigns]
  );

  const [focusedCampaignId, setFocusedCampaignId] = useState<string>(
    activeCampaigns[0]?.id || campaigns[0]?.id || ''
  );

  const focusedCampaign =
    activeCampaigns.find((c) => c.id === focusedCampaignId) ||
    activeCampaigns[0] ||
    campaigns[0];

  const today = toISODate(new Date());
  const nextWeek = addDays(today, 7);

  const metrics = useMemo(() => {
    const allContents = activeCampaigns.flatMap((c) => c.contents);
    const pendingApproval = allContents.filter(
      (i) => i.status === 'Menunggu Persetujuan'
    ).length;
    const scheduledThisWeek = allContents.filter(
      (i) =>
        (i.status === 'Terjadwal' || i.status === 'Disetujui') &&
        i.scheduledDate >= today &&
        i.scheduledDate <= nextWeek
    ).length;
    const needsRevision = allContents.filter(
      (i) => i.status === 'Perlu Revisi Jadwal' || i.status === 'Perlu Revisi Konten'
    ).length;

    const kpiScores = campaigns
      .map((c) => getCampaignAverageKpi(c))
      .filter((score) => score > 0);
    const avgKpi =
      kpiScores.length > 0
        ? Math.round(kpiScores.reduce((a, b) => a + b, 0) / kpiScores.length)
        : 0;

    return { pendingApproval, scheduledThisWeek, needsRevision, avgKpi };
  }, [activeCampaigns, campaigns, today, nextWeek]);

  // Role-filtered Action Items ("Yang Perlu Kamu Lakukan Sekarang")
  const todoItems = useMemo(() => {
    const items: {
      id: string;
      campaign: Campaign;
      content?: ContentItem;
      title: string;
      subtitle: string;
      actionLabel: string;
      urgent: boolean;
      onClick: () => void;
    }[] = [];

    activeCampaigns.forEach((camp) => {
      camp.contents.forEach((c) => {
        if (role === 'atasan') {
          if (c.status === 'Menunggu Persetujuan') {
            items.push({
              id: `todo-${c.id}`,
              campaign: camp,
              content: c,
              title: `Tinjau: ${c.title}`,
              subtitle: `${camp.name} · ${c.platform} (${formatTanggalSingkat(c.scheduledDate)})`,
              actionLabel: 'Putuskan',
              urgent: true,
              onClick: () => onOpenContent(camp, c),
            });
          }
        } else {
          if (c.status === 'Perlu Revisi Jadwal' || c.status === 'Perlu Revisi Konten') {
            items.push({
              id: `todo-rev-${c.id}`,
              campaign: camp,
              content: c,
              title: `${c.status}: ${c.title}`,
              subtitle: `${camp.name} · Perlu tindakan segera`,
              actionLabel: 'Revisi',
              urgent: true,
              onClick: () => onOpenContent(camp, c),
            });
          } else if (isDueToPublish(c)) {
            items.push({
              id: `todo-due-${c.id}`,
              campaign: camp,
              content: c,
              title: `Waktunya Terbit: ${c.title}`,
              subtitle: `${c.platform} · Jadwal ${c.scheduledTime} WIB`,
              actionLabel: 'Terbitkan',
              urgent: true,
              onClick: () => onOpenContent(camp, c),
            });
          } else if (c.status === 'Draft' || c.status === 'Disetujui' || c.status === 'Terbit') {
            items.push({
              id: `todo-next-${c.id}`,
              campaign: camp,
              content: c,
              title: c.title,
              subtitle: `${c.status} · ${camp.name}`,
              actionLabel: 'Lanjutkan',
              urgent: false,
              onClick: () => onOpenContent(camp, c),
            });
          }
        }
      });
    });

    return items.slice(0, 6);
  }, [activeCampaigns, role, onOpenContent]);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Intro */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1
            className="leading-tight text-[#2d2d2d]"
            style={{ fontSize: 'clamp(1.85rem, 4vw, 3rem)' }}
          >
            Meja Kerja PenaHumas
          </h1>
          <p className="text-base md:text-lg text-[#2d2d2d]/80 mt-1">
            {role === 'staf'
              ? 'Halo Staf Humas! Pantau jadwal terbit, revisi, dan performa kampanye hari ini.'
              : 'Halo Atasan! Tinjau pengajuan jadwal konten dan pantau capaian KPI tim.'}
          </p>
        </div>

        {role === 'staf' && (
          <div className="shrink-0">
            <SketchButton
              variant="primary"
              size="sm"
              icon={<Plus className="w-5 h-5" strokeWidth={3} />}
              onClick={onNewCampaign}
            >
              Kampanye Baru
            </SketchButton>
          </div>
        )}
      </div>

      {/* 4 Summary Cards: Pink, Yellow, Green, Blue */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SketchCard
          variant="pink"
          decoration="tack-pink"
          rotate="left"
          shadow="hard"
          onClick={() => onNavigate('persetujuan')}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-[#2d2d2d]/80">Menunggu Persetujuan</div>
              <div className="font-heading text-4xl mt-1 tabular-nums">
                {metrics.pendingApproval}
              </div>
              <div className="text-xs mt-1">Konten menanti keputusan Atasan</div>
            </div>
            <span
              className="w-11 h-11 flex items-center justify-center bg-white border-2 border-[#2d2d2d] shrink-0"
              style={{ borderRadius: WOBBLY.wobblyCircle }}
            >
              <Clock className="w-5 h-5" strokeWidth={2.8} />
            </span>
          </div>
        </SketchCard>

        <SketchCard
          variant="yellow"
          decoration="tape"
          rotate="right"
          shadow="hard"
          onClick={() => onNavigate('kalender')}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-[#2d2d2d]/80">Terjadwal Minggu Ini</div>
              <div className="font-heading text-4xl mt-1 tabular-nums">
                {metrics.scheduledThisWeek}
              </div>
              <div className="text-xs mt-1">Siap tayang dalam 7 hari</div>
            </div>
            <span
              className="w-11 h-11 flex items-center justify-center bg-white border-2 border-[#2d2d2d] shrink-0"
              style={{ borderRadius: WOBBLY.wobblyCircle }}
            >
              <CalendarCheck className="w-5 h-5" strokeWidth={2.8} />
            </span>
          </div>
        </SketchCard>

        <SketchCard
          variant="green"
          decoration="tack-blue"
          rotate="left"
          shadow="hard"
          onClick={() => onNavigate('performa')}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-[#2d2d2d]/80">Rata-rata KPI</div>
              <div className="font-heading text-4xl mt-1 tabular-nums">{metrics.avgKpi}%</div>
              <div className="text-xs mt-1">Pencapaian ER vs target</div>
            </div>
            <span
              className="w-11 h-11 flex items-center justify-center bg-white border-2 border-[#2d2d2d] shrink-0"
              style={{ borderRadius: WOBBLY.wobblyCircle }}
            >
              <TrendingUp className="w-5 h-5" strokeWidth={2.8} />
            </span>
          </div>
        </SketchCard>

        <SketchCard
          variant="blue"
          rotate="right"
          shadow="hard"
          onClick={() => onNavigate('kampanye')}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-[#2d2d2d]/80">Perlu Revisi</div>
              <div className="font-heading text-4xl mt-1 tabular-nums">
                {metrics.needsRevision}
              </div>
              <div className="text-xs mt-1">Jadwal atau konten ditandai</div>
            </div>
            <span
              className="w-11 h-11 flex items-center justify-center bg-white border-2 border-[#2d2d2d] shrink-0"
              style={{ borderRadius: WOBBLY.wobblyCircle }}
            >
              <AlertCircle className="w-5 h-5" strokeWidth={2.8} />
            </span>
          </div>
        </SketchCard>
      </div>

      {/* Main 2-Area Desktop Layout (Main: Flowchart & Active Campaigns | Side: Todo & Alerts) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 items-start">
        {/* Main Column */}
        <div className="flex flex-col gap-5 min-w-0">
          {/* Campaign Selector Strip for Flowchart */}
          {campaigns.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {campaigns.map((camp) => {
                  const selected = focusedCampaign?.id === camp.id;
                  return (
                    <button
                      key={camp.id}
                      type="button"
                      onClick={() => setFocusedCampaignId(camp.id)}
                      className="min-h-[44px] px-3.5 py-1.5 text-sm md:text-base border-2 border-[#2d2d2d] cursor-pointer sketch-pressable"
                      style={{
                        borderRadius: WOBBLY.wobblySm,
                        background: selected ? GRADIENTS.yellow : '#FFFFFF',
                        boxShadow: selected ? '3px 3px 0px 0px #2d2d2d' : 'none',
                        fontWeight: selected ? 700 : 400,
                      }}
                    >
                      {camp.name}
                    </button>
                  );
                })}
              </div>
              {focusedCampaign && (
                <button
                  type="button"
                  onClick={() => onSelectCampaign(focusedCampaign.id, focusedCampaign.currentStep)}
                  className="text-base font-bold wavy-underline inline-flex items-center gap-1 cursor-pointer min-h-[44px]"
                >
                  <span>Buka Detail Kampanye</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.8} />
                </button>
              )}
            </div>
          )}

          {/* Flowchart Mini */}
          {focusedCampaign ? (
            <FlowchartMini
              activeStep={focusedCampaign.currentStep}
              campaignName={focusedCampaign.name}
              onStepClick={(step) => onSelectCampaign(focusedCampaign.id, step)}
            />
          ) : (
            <EmptyState
              emoji="🎨"
              title="Belum ada kampanye aktif"
              description="Yuk mulai kampanye kehumasan pertamamu dengan menekan tombol Kampanye Baru."
              actionLabel={role === 'staf' ? 'Buat Kampanye Baru' : undefined}
              onAction={role === 'staf' ? onNewCampaign : undefined}
            />
          )}

          {/* Active Campaigns Quick List */}
          {activeCampaigns.length > 0 && (
            <SketchCard stickyLabel="Daftar Kampanye Aktif">
              <div className="flex flex-col gap-3">
                {activeCampaigns.map((camp) => (
                  <div
                    key={camp.id}
                    className="p-3.5 bg-[#FFFEF3] border-2 border-[#2d2d2d] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    style={{ borderRadius: WOBBLY.wobblySm }}
                  >
                    <div className="min-w-0">
                      <div className="font-heading text-lg truncate">{camp.name}</div>
                      <div className="text-sm text-[#2d2d2d]/75">
                        Langkah {camp.currentStep} dari 11 · {camp.contents.length} konten
                      </div>
                    </div>
                    <SketchButton
                      variant="secondary"
                      size="sm"
                      onClick={() => onSelectCampaign(camp.id, camp.currentStep)}
                    >
                      Kelola Alur
                    </SketchButton>
                  </div>
                ))}
              </div>
            </SketchCard>
          )}
        </div>

        {/* Side Column: Yang Perlu Kamu Lakukan Sekarang */}
        <div className="flex flex-col gap-5 min-w-0">
          <SketchCard
            variant="yellow"
            decoration={isDesktop ? 'tape' : 'none'}
            shadow="hard"
            stickyLabel="Yang Perlu Kamu Lakukan Sekarang"
          >
            {todoItems.length === 0 ? (
              <EmptyState
                emoji="☕"
                title="Semua tugas beres!"
                description={
                  role === 'atasan'
                    ? 'Tidak ada pengajuan jadwal yang menunggu persetujuan saat ini.'
                    : 'Belum ada revisi atau konten yang mendesak. Cek kalender untuk menjadwalkan konten baru.'
                }
              />
            ) : (
              <div className="flex flex-col gap-3">
                {todoItems.map((todo) => (
                  <div
                    key={todo.id}
                    className="p-3 bg-white border-2 border-[#2d2d2d] flex flex-col gap-2"
                    style={{
                      borderRadius: WOBBLY.wobblySm,
                      boxShadow: '2px 2px 0px 0px #2d2d2d',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-base leading-snug">{todo.title}</div>
                        <div className="text-xs text-[#2d2d2d]/75 mt-0.5">{todo.subtitle}</div>
                      </div>
                      {todo.content && <StatusBadge status={todo.content.status} />}
                    </div>
                    <div className="flex justify-end">
                      <SketchButton
                        variant={todo.urgent ? 'primary' : 'secondary'}
                        size="sm"
                        onClick={todo.onClick}
                      >
                        {todo.actionLabel}
                      </SketchButton>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SketchCard>

          {/* Compact Recent Notifications on Dashboard */}
          <SketchCard stickyLabel="Catatan Terbaru">
            {notifications.length === 0 ? (
              <p className="text-sm text-[#2d2d2d]/75">Tidak ada notifikasi baru.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {notifications.slice(0, 3).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => onNavigate(n.targetPage)}
                    className="w-full p-2.5 text-left bg-[#FFFEF3] border-2 border-dashed border-[#2d2d2d] cursor-pointer hover:bg-[#E0E8FA]/40"
                    style={{ borderRadius: WOBBLY.wobblySm }}
                  >
                    <div className="font-bold text-sm">{n.title}</div>
                    <div className="text-xs text-[#2d2d2d]/75">{n.message}</div>
                  </button>
                ))}
              </div>
            )}
          </SketchCard>
        </div>
      </div>
    </div>
  );
};
