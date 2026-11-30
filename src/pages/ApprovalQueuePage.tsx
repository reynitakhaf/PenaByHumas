import React, { useMemo } from 'react';
import { AlertTriangle, History, ThumbsDown, ThumbsUp } from 'lucide-react';
import { GRADIENTS, WOBBLY } from '../config/tokens';
import { Campaign, ContentItem, ContentStatus, UserRole } from '../types/penahumas';
import {
  formatHour,
  formatTanggalLengkap,
  formatTanggalSingkat,
  isTimeInGoldenHours,
} from '../utils/workflow';
import { EmptyState } from '../components/ui/EmptyState';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { StatusBadge } from '../components/ui/StatusBadge';

interface ApprovalQueuePageProps {
  campaigns: Campaign[];
  role: UserRole;
  onToggleRole: (role: UserRole) => void;
  onApprove: (campaignId: string, contentId: string) => void;
  onOpenRejectModal: (campaign: Campaign, content: ContentItem) => void;
  onOpenContent: (campaign: Campaign, content: ContentItem) => void;
}

export const ApprovalQueuePage: React.FC<ApprovalQueuePageProps> = ({
  campaigns,
  role,
  onToggleRole,
  onApprove,
  onOpenRejectModal,
  onOpenContent,
}) => {
  const pendingItems = useMemo(() => {
    const list: { campaign: Campaign; content: ContentItem }[] = [];
    campaigns.forEach((camp) => {
      if (camp.currentStep === 11) return;
      camp.contents.forEach((c) => {
        if (c.status === 'Menunggu Persetujuan') {
          list.push({ campaign: camp, content: c });
        }
      });
    });
    return list;
  }, [campaigns]);

  const revisionWaitingItems = useMemo(() => {
    const list: { campaign: Campaign; content: ContentItem }[] = [];
    campaigns.forEach((camp) => {
      if (camp.currentStep === 11) return;
      camp.contents.forEach((c) => {
        if (c.status === 'Perlu Revisi Jadwal') {
          list.push({ campaign: camp, content: c });
        }
      });
    });
    return list;
  }, [campaigns]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3.8vw, 2.75rem)' }} className="leading-tight">
            Antrean Persetujuan Jadwal
          </h1>
          <p className="text-base text-[#2d2d2d]/80">
            Langkah 5: Keputusan Atasan untuk menyetujui atau meminta revisi jadwal tayang.
          </p>
        </div>
        {role !== 'atasan' && (
          <SketchButton
            variant="warning"
            size="sm"
            onClick={() => onToggleRole('atasan')}
          >
            Beralih ke Peran Atasan
          </SketchButton>
        )}
      </div>

      {role !== 'atasan' && (
        <SketchCard variant="yellow" dashed>
          <p className="text-base">
            Kamu sedang masuk sebagai <strong>Staf Humas</strong>. Tombol Setujui dan Tolak
            dinonaktifkan karena hanya <strong>Atasan</strong> yang berhak mengambil keputusan
            pada tahap ini.
          </p>
        </SketchCard>
      )}

      {pendingItems.length === 0 ? (
        <EmptyState
          emoji="✅"
          title="Antrean persetujuan kosong"
          description="Semua jadwal konten yang diajukan sudah diputuskan oleh Atasan."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {pendingItems.map(({ campaign, content }) => {
            const golden = isTimeInGoldenHours(
              content.scheduledTime,
              campaign.heatmapData[content.platform]
            );
            return (
              <SketchCard
                key={content.id}
                variant="default"
                decoration="tack-pink"
                shadow="hard"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={content.status} />
                    <span className="text-sm text-[#2d2d2d]/75">
                      {campaign.name}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl leading-snug">{content.title}</h3>
                    <div className="text-sm text-[#2d2d2d]/80 mt-1 tabular-nums">
                      {content.platform} · {content.type} · PJ: <strong>{content.pic}</strong>
                    </div>
                  </div>

                  <div
                    className="p-3 bg-[#FFFEF3] border-2 border-dashed border-[#2d2d2d] text-base"
                    style={{ borderRadius: WOBBLY.wobblySm }}
                  >
                    {content.caption}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm tabular-nums">
                    <span>
                      Usulan Tayang: <strong>{formatTanggalLengkap(content.scheduledDate)}</strong>{' '}
                      pukul <strong>{content.scheduledTime} WIB</strong>
                    </span>
                  </div>

                  {!golden.isGolden && (
                    <div
                      className="p-2.5 border-2 border-[#2d2d2d] text-sm flex items-start gap-2"
                      style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.pink }}
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2.8} />
                      <span>
                        Di luar Jam Emas {content.platform} ({golden.goldenHours.map(formatHour).join(', ')}).
                      </span>
                    </div>
                  )}

                  {content.scheduleRevisions.length > 0 && (
                    <div
                      className="p-2.5 bg-[#E0E8FA]/50 border border-[#2d2d2d] text-xs"
                      style={{ borderRadius: WOBBLY.wobblySm }}
                    >
                      <div className="font-bold flex items-center gap-1">
                        <History className="w-3.5 h-3.5" strokeWidth={2.6} />
                        <span>
                          Sudah melalui {content.scheduleRevisions.length} putaran revisi
                        </span>
                      </div>
                      <div className="mt-0.5">
                        Catatan terakhir:{' '}
                        {content.scheduleRevisions[content.scheduleRevisions.length - 1].note}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t-2 border-dashed border-[#2d2d2d] flex flex-col sm:flex-row gap-2.5">
                    <SketchButton
                      variant="success"
                      size="sm"
                      disabled={role !== 'atasan'}
                      icon={<ThumbsUp className="w-4 h-4" strokeWidth={2.8} />}
                      onClick={() => onApprove(campaign.id, content.id)}
                    >
                      Setujui
                    </SketchButton>
                    <SketchButton
                      variant="primary"
                      size="sm"
                      disabled={role !== 'atasan'}
                      icon={<ThumbsDown className="w-4 h-4" strokeWidth={2.8} />}
                      onClick={() => onOpenRejectModal(campaign, content)}
                    >
                      Tolak + Catatan
                    </SketchButton>
                    <SketchButton
                      variant="ghost"
                      size="sm"
                      onClick={() => onOpenContent(campaign, content)}
                    >
                      Detail
                    </SketchButton>
                  </div>
                </div>
              </SketchCard>
            );
          })}
        </div>
      )}

      {/* Items currently in Perlu Revisi Jadwal */}
      {revisionWaitingItems.length > 0 && (
        <SketchCard variant="pink" stickyLabel="Sedang Menunggu Revisi Jadwal dari Staf">
          <div className="flex flex-col gap-3">
            {revisionWaitingItems.map(({ campaign, content }) => {
              const lastRev =
                content.scheduleRevisions[content.scheduleRevisions.length - 1];
              return (
                <div
                  key={content.id}
                  className="p-3 bg-white border-2 border-[#2d2d2d] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  style={{ borderRadius: WOBBLY.wobblySm }}
                >
                  <div>
                    <div className="font-bold">{content.title}</div>
                    <div className="text-sm text-[#2d2d2d]/80">
                      Putaran ke-{lastRev?.round ?? 1} ({formatTanggalSingkat(lastRev?.date || '')}):{' '}
                      {lastRev?.note}
                    </div>
                  </div>
                  <SketchButton
                    variant="secondary"
                    size="sm"
                    onClick={() => onOpenContent(campaign, content)}
                  >
                    Buka Konten
                  </SketchButton>
                </div>
              );
            })}
          </div>
        </SketchCard>
      )}
    </div>
  );
};
