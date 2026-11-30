import React, { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Send, UploadCloud } from 'lucide-react';
import { GRADIENTS, WOBBLY } from '../config/tokens';
import { Campaign, ContentItem, ContentStatus, UserRole } from '../types/penahumas';
import {
  formatTanggalSingkat,
  isContentKpiMet,
  isDueToPublish,
} from '../utils/workflow';
import { PerformanceCharts } from '../components/charts/PerformanceCharts';
import { EmptyState } from '../components/ui/EmptyState';
import { ResponsiveTable, TableColumn } from '../components/ui/ResponsiveTable';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { StatusBadge } from '../components/ui/StatusBadge';

interface PerformancePageProps {
  campaigns: Campaign[];
  role: UserRole;
  onTransitionStatus: (
    campaignId: string,
    contentId: string,
    nextStatus: ContentStatus,
    extra?: Partial<ContentItem>
  ) => void;
  onOpenContent: (
    campaign: Campaign,
    content: ContentItem,
    mode?: 'view' | 'metrics' | 'revise-content'
  ) => void;
}

export const PerformancePage: React.FC<PerformancePageProps> = ({
  campaigns,
  role,
  onTransitionStatus,
  onOpenContent,
}) => {
  const activeCampaigns = useMemo(
    () => campaigns.filter((c) => c.currentStep < 11),
    [campaigns]
  );
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(
    activeCampaigns[0]?.id || campaigns[0]?.id || ''
  );

  const campaign =
    campaigns.find((c) => c.id === selectedCampaignId) ||
    activeCampaigns[0] ||
    campaigns[0];

  if (!campaign) {
    return (
      <EmptyState
        emoji="📊"
        title="Belum ada data performa"
        description="Buat kampanye dan terbitkan konten terlebih dahulu untuk memantau performanya."
      />
    );
  }

  const readyToPublish = campaign.contents.filter(
    (c) => c.status === 'Disetujui' || c.status === 'Terjadwal'
  );
  const monitoredContents = campaign.contents.filter((c) =>
    [
      'Terbit',
      'Dipantau',
      'Perlu Revisi Konten',
      'Diunggah Ulang',
      'Target Tercapai',
      'Dievaluasi',
      'Selesai',
    ].includes(c.status)
  );

  const columns: TableColumn<ContentItem>[] = [
    {
      key: 'title',
      header: 'Konten',
      render: (row) => (
        <div className="min-w-[180px]">
          <div className="font-bold">{row.title}</div>
          <div className="text-xs text-[#2d2d2d]/70">
            {row.platform} · {formatTanggalSingkat(row.scheduledDate)}
            {row.contentVersions.length > 0 && ` · Versi ${row.contentVersions.length}`}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'reach',
      header: 'Jangkauan',
      align: 'right',
      render: (row) =>
        row.metrics ? row.metrics.reach.toLocaleString('id-ID') : '-',
    },
    {
      key: 'er',
      header: 'ER (%)',
      align: 'right',
      render: (row) =>
        row.metrics ? `${row.metrics.engagementRate}%` : '-',
    },
    {
      key: 'kpi',
      header: 'Indikator Target',
      render: (row) => {
        if (!row.metrics) {
          return <span className="text-sm text-[#2d2d2d]/60">Belum diinput</span>;
        }
        const met = isContentKpiMet(row.metrics, campaign.goals);
        return (
          <span
            className="inline-block px-2.5 py-0.5 text-sm font-bold border-2 border-[#2d2d2d] whitespace-nowrap"
            style={{
              borderRadius: WOBBLY.wobblySm,
              background: met ? GRADIENTS.green : GRADIENTS.pink,
            }}
          >
            {met ? '✓ Target Tercapai' : '✕ Belum Tercapai'}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (row) => (
        <div className="flex flex-wrap justify-end gap-1.5">
          {role === 'staf' && row.status === 'Terbit' && (
            <SketchButton
              variant="secondary"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onTransitionStatus(campaign.id, row.id, 'Dipantau');
                onOpenContent(campaign, { ...row, status: 'Dipantau' }, 'metrics');
              }}
            >
              Pantau
            </SketchButton>
          )}
          {role === 'staf' &&
            (row.status === 'Dipantau' || row.status === 'Diunggah Ulang') && (
              <SketchButton
                variant="secondary"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenContent(campaign, row, 'metrics');
                }}
              >
                Input Metrik
              </SketchButton>
            )}
          {role === 'staf' && row.status === 'Perlu Revisi Konten' && (
            <SketchButton
              variant="primary"
              size="sm"
              icon={<UploadCloud className="w-4 h-4" strokeWidth={2.6} />}
              onClick={(e) => {
                e.stopPropagation();
                onOpenContent(campaign, row, 'revise-content');
              }}
            >
              Revisi & Unggah
            </SketchButton>
          )}
          <SketchButton
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onOpenContent(campaign, row, 'view');
            }}
          >
            Detail
          </SketchButton>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 style={{ fontSize: 'clamp(1.75rem, 3.8vw, 2.75rem)' }} className="leading-tight">
          Publikasi & Pantau Performa
        </h1>
        <p className="text-base text-[#2d2d2d]/80">
          Langkah 6–8: Terbitkan konten terjadwal, input metrik manual, dan cek ketercapaian KPI.
        </p>
      </div>

      {/* Campaign Switcher */}
      <div className="flex flex-wrap gap-2">
        {campaigns.map((c) => {
          const active = c.id === campaign.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCampaignId(c.id)}
              className="min-h-[44px] px-4 py-1.5 border-2 border-[#2d2d2d] cursor-pointer sketch-pressable"
              style={{
                borderRadius: WOBBLY.wobblySm,
                background: active ? GRADIENTS.blue : '#FFFFFF',
                fontWeight: active ? 700 : 400,
              }}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      {/* Target KPI Reference */}
      <SketchCard variant="yellow" stickyLabel="Target KPI Kampanye">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
          <div className="p-3 bg-white border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
            <div className="text-xs text-[#2d2d2d]/70">Target Jangkauan</div>
            <div className="font-heading text-2xl">
              {campaign.goals.kpiReach.toLocaleString('id-ID')}
            </div>
          </div>
          <div className="p-3 bg-white border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
            <div className="text-xs text-[#2d2d2d]/70">Target Engagement Rate</div>
            <div className="font-heading text-2xl">{campaign.goals.kpiEngagementRate}%</div>
          </div>
          <div className="p-3 bg-white border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
            <div className="text-xs text-[#2d2d2d]/70">Target Klik Tautan</div>
            <div className="font-heading text-2xl">
              {campaign.goals.kpiClicks.toLocaleString('id-ID')}
            </div>
          </div>
        </div>
      </SketchCard>

      {/* Step 6: Antrean Terbit */}
      {readyToPublish.length > 0 && (
        <SketchCard variant="blue" stickyLabel="Langkah 6: Siap Terbit Sesuai Jadwal">
          <div className="flex flex-col gap-3">
            {readyToPublish.map((item) => {
              const due = isDueToPublish(item);
              return (
                <div
                  key={item.id}
                  className="p-3.5 bg-white border-2 border-[#2d2d2d] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ borderRadius: WOBBLY.wobblySm }}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <StatusBadge status={item.status} />
                      {due && (
                        <span
                          className="px-2 py-0.5 text-xs font-bold border-2 border-[#2d2d2d]"
                          style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.pink }}
                        >
                          ⏰ Waktunya Terbit!
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-lg">{item.title}</div>
                    <div className="text-sm text-[#2d2d2d]/75 tabular-nums">
                      {item.platform} · {formatTanggalSingkat(item.scheduledDate)} {item.scheduledTime} WIB
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {role === 'staf' && item.status === 'Disetujui' && (
                      <SketchButton
                        variant="secondary"
                        size="sm"
                        onClick={() => onTransitionStatus(campaign.id, item.id, 'Terjadwal')}
                      >
                        Masuk Antrean
                      </SketchButton>
                    )}
                    {role === 'staf' && item.status === 'Terjadwal' && (
                      <SketchButton
                        variant="primary"
                        size="sm"
                        icon={<Send className="w-4 h-4" strokeWidth={2.6} />}
                        onClick={() =>
                          onTransitionStatus(campaign.id, item.id, 'Terbit', {
                            publishedAt: new Date().toISOString(),
                          })
                        }
                      >
                        Tandai Sudah Terbit
                      </SketchButton>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </SketchCard>
      )}

      {/* Hand-drawn Bar & Line Charts */}
      <PerformanceCharts
        contents={campaign.contents}
        targetEr={campaign.goals.kpiEngagementRate}
        targetReach={campaign.goals.kpiReach}
      />

      {/* Table of Monitored Contents */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="w-5 h-5" strokeWidth={2.6} />
          <h2 className="text-xl md:text-2xl">Tabel Performa Konten Terbit</h2>
        </div>

        <ResponsiveTable
          data={monitoredContents}
          columns={columns}
          keyExtractor={(r) => r.id}
          onRowClick={(r) => onOpenContent(campaign, r, 'view')}
          emptyState={
            <EmptyState
              emoji="📈"
              title="Belum ada konten yang terbit"
              description="Tandai konten terjadwal sebagai Sudah Terbit untuk mulai mencatat jangkauan dan engagement."
            />
          }
        />
      </div>

      {role === 'staf' &&
        monitoredContents.some((c) => c.status === 'Dipantau' && c.metrics) && (
          <div className="flex items-center gap-2 text-sm text-[#2d2d2d]/80">
            <CheckCircle2 className="w-4 h-4 text-[#2d2d2d]" strokeWidth={2.6} />
            <span>
              Tip: Klik baris konten yang sudah diinput metriknya untuk menandai{' '}
              <strong>Target Tercapai</strong> atau <strong>Perlu Revisi Konten</strong>.
            </span>
          </div>
        )}
    </div>
  );
};
