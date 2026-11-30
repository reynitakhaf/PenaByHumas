import React from 'react';
import { FileText } from 'lucide-react';
import { WOBBLY } from '../config/tokens';
import { Campaign } from '../types/penahumas';
import { formatTanggalSingkat, getCampaignAverageKpi } from '../utils/workflow';
import { EmptyState } from '../components/ui/EmptyState';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';

interface ArchivePageProps {
  campaigns: Campaign[];
  onOpenReport: (campaignId: string) => void;
}

export const ArchivePage: React.FC<ArchivePageProps> = ({ campaigns, onOpenReport }) => {
  const archived = campaigns.filter((c) => c.currentStep === 11);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 style={{ fontSize: 'clamp(1.75rem, 3.8vw, 2.75rem)' }} className="leading-tight">
          Arsip Kampanye Selesai
        </h1>
        <p className="text-base text-[#2d2d2d]/80">
          Kumpulan kampanye kehumasan yang telah menuntaskan seluruh 11 tahapan dan evaluasi.
        </p>
      </div>

      {archived.length === 0 ? (
        <EmptyState
          emoji="📦"
          title="Arsip masih kosong"
          description="Selesaikan evaluasi dan klik 'Tandai Kampanye Selesai' pada halaman Evaluasi & Laporan."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {archived.map((camp) => {
            const avgKpi = getCampaignAverageKpi(camp);
            const totalReach = camp.contents.reduce(
              (acc, c) => acc + (c.metrics?.reach ?? 0),
              0
            );
            return (
              <SketchCard
                key={camp.id}
                variant="green"
                decoration="tape"
                shadow="hard"
              >
                <div className="relative">
                  {/* Pink SELESAI Stamp */}
                  <div
                    className="inline-block mb-3 px-3 py-0.5 border-[3px] border-[#EF3D8B] text-[#EF3D8B] font-heading text-lg tracking-wider -rotate-6 bg-white/90 select-none"
                    style={{ borderRadius: WOBBLY.wobblySm }}
                  >
                    SELESAI
                  </div>

                  <h3 className="text-xl md:text-2xl leading-snug">{camp.name}</h3>
                  <p className="text-base text-[#2d2d2d]/85 mt-1">{camp.description}</p>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-center tabular-nums">
                    <div className="p-2 bg-white border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
                      <div className="text-xs text-[#2d2d2d]/70">Konten</div>
                      <div className="font-heading text-xl">{camp.contents.length}</div>
                    </div>
                    <div className="p-2 bg-white border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
                      <div className="text-xs text-[#2d2d2d]/70">Jangkauan</div>
                      <div className="font-heading text-xl">
                        {(totalReach / 1000).toFixed(1)}rb
                      </div>
                    </div>
                    <div className="p-2 bg-white border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
                      <div className="text-xs text-[#2d2d2d]/70">KPI ER</div>
                      <div className="font-heading text-xl">{avgKpi}%</div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t-2 border-dashed border-[#2d2d2d] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm text-[#2d2d2d]/75">
                      Diarsipkan: {formatTanggalSingkat(camp.completedAt || camp.createdAt)}
                    </span>
                    <SketchButton
                      variant="secondary"
                      size="sm"
                      icon={<FileText className="w-4 h-4" strokeWidth={2.6} />}
                      onClick={() => onOpenReport(camp.id)}
                    >
                      Lihat Laporan
                    </SketchButton>
                  </div>
                </div>
              </SketchCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
