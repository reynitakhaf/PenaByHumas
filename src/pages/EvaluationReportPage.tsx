import React, { useEffect, useState } from 'react';
import { Award, Check, Copy, Printer } from 'lucide-react';
import { GRADIENTS, WOBBLY } from '../config/tokens';
import { Campaign, CampaignEvaluation, NavPage, UserRole } from '../types/penahumas';
import { formatTanggalSingkat, getCampaignAverageKpi, toISODate } from '../utils/workflow';
import { EmptyState } from '../components/ui/EmptyState';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { SketchTextarea } from '../components/ui/SketchInput';
import { StatusBadge } from '../components/ui/StatusBadge';

interface EvaluationReportPageProps {
  campaigns: Campaign[];
  selectedCampaignId: string;
  onSelectCampaignId: (id: string) => void;
  role: UserRole;
  onSaveEvaluation: (campaignId: string, evaluation: CampaignEvaluation) => void;
  onCompleteCampaign: (campaignId: string) => void;
  onNavigate: (page: NavPage) => void;
}

export const EvaluationReportPage: React.FC<EvaluationReportPageProps> = ({
  campaigns,
  selectedCampaignId,
  onSelectCampaignId,
  role,
  onSaveEvaluation,
  onCompleteCampaign,
  onNavigate,
}) => {
  const campaign =
    campaigns.find((c) => c.id === selectedCampaignId) || campaigns[0];

  const [whatWorked, setWhatWorked] = useState('');
  const [whatLacked, setWhatLacked] = useState('');
  const [lessonsLearned, setLessonsLearned] = useState('');
  const [nextRecommendations, setNextRecommendations] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [justStamped, setJustStamped] = useState(false);

  useEffect(() => {
    if (campaign) {
      setWhatWorked(campaign.evaluation?.whatWorked || '');
      setWhatLacked(campaign.evaluation?.whatLacked || '');
      setLessonsLearned(campaign.evaluation?.lessonsLearned || '');
      setNextRecommendations(campaign.evaluation?.nextRecommendations || '');
      setError('');
      setJustStamped(false);
    }
  }, [campaign?.id]);

  if (!campaign) {
    return (
      <EmptyState
        emoji="📋"
        title="Belum ada kampanye untuk dievaluasi"
        description="Buat kampanye terlebih dahulu di menu Kampanye."
      />
    );
  }

  const avgKpi = getCampaignAverageKpi(campaign);
  const totalReach = campaign.contents.reduce(
    (sum, c) => sum + (c.metrics?.reach ?? 0),
    0
  );
  const totalClicks = campaign.contents.reduce(
    (sum, c) => sum + (c.metrics?.clicks ?? 0),
    0
  );

  const handleSaveEval = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatWorked.trim() || !lessonsLearned.trim()) {
      setError('Mohon isi minimal poin "Apa yang berhasil" dan "Pelajaran yang dipetik".');
      return;
    }
    setError('');
    onSaveEvaluation(campaign.id, {
      whatWorked: whatWorked.trim(),
      whatLacked: whatLacked.trim() || '-',
      lessonsLearned: lessonsLearned.trim(),
      nextRecommendations: nextRecommendations.trim() || '-',
      evaluatedAt: toISODate(new Date()),
      evaluator: 'Staf Humas',
    });
  };

  const handleCopySummary = async () => {
    const summaryText = [
      `LAPORAN KAMPANYE PENAHUMAS`,
      `Nama Kampanye: ${campaign.name}`,
      `Tujuan: ${campaign.goals.objective}`,
      `Target KPI: Jangkauan ${campaign.goals.kpiReach.toLocaleString('id-ID')} | ER ${campaign.goals.kpiEngagementRate}% | Klik ${campaign.goals.kpiClicks}`,
      `Realisasi Total: Jangkauan ${totalReach.toLocaleString('id-ID')} | Klik ${totalClicks.toLocaleString('id-ID')} | Rata-rata KPI ${avgKpi}%`,
      `Jumlah Konten: ${campaign.contents.length}`,
      ``,
      `HASIL EVALUASI:`,
      `- Yang Berhasil: ${whatWorked || '-'}`,
      `- Yang Kurang: ${whatLacked || '-'}`,
      `- Pelajaran: ${lessonsLearned || '-'}`,
      `- Rekomendasi: ${nextRecommendations || '-'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleComplete = () => {
    onCompleteCampaign(campaign.id);
    setJustStamped(true);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header (Hidden when printing) */}
      <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3.8vw, 2.75rem)' }} className="leading-tight">
            Evaluasi & Laporan Kampanye
          </h1>
          <p className="text-base text-[#2d2d2d]/80">
            Langkah 9–11: Catat evaluasi, pratinjau laporan cetak PDF, dan arsipkan kampanye selesai.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <SketchButton
            variant="secondary"
            size="sm"
            icon={copied ? <Check className="w-4 h-4" strokeWidth={2.8} /> : <Copy className="w-4 h-4" strokeWidth={2.6} />}
            onClick={handleCopySummary}
          >
            {copied ? 'Ringkasan Disalin!' : 'Salin Ringkasan'}
          </SketchButton>
          <SketchButton
            variant="primary"
            size="sm"
            icon={<Printer className="w-4 h-4" strokeWidth={2.6} />}
            onClick={() => window.print()}
          >
            Cetak / Simpan PDF
          </SketchButton>
        </div>
      </div>

      {/* Campaign Selector (Hidden when printing) */}
      <div className="no-print flex flex-wrap gap-2">
        {campaigns.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelectCampaignId(c.id)}
            className="min-h-[44px] px-4 py-1.5 border-2 border-[#2d2d2d] cursor-pointer sketch-pressable"
            style={{
              borderRadius: WOBBLY.wobblySm,
              background: c.id === campaign.id ? GRADIENTS.green : '#FFFFFF',
              fontWeight: c.id === campaign.id ? 700 : 400,
            }}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* STEP 9: FORM EVALUASI (Hidden on print because report below already renders evaluation) */}
      <div className="no-print">
        <SketchCard stickyLabel="Langkah 9: Formulir Evaluasi Kampanye">
          <form onSubmit={handleSaveEval} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SketchTextarea
              label="Apa yang berhasil?"
              required
              disabled={role !== 'staf' || campaign.currentStep === 11}
              placeholder="Contoh: Infografis di Jam Emas 19.00 menghasilkan klik tertinggi..."
              value={whatWorked}
              onChange={(e) => setWhatWorked(e.target.value)}
            />
            <SketchTextarea
              label="Apa yang masih kurang?"
              disabled={role !== 'staf' || campaign.currentStep === 11}
              placeholder="Contoh: Hook video pendek belum cukup kuat di 3 detik awal..."
              value={whatLacked}
              onChange={(e) => setWhatLacked(e.target.value)}
            />
            <SketchTextarea
              label="Pelajaran yang dipetik (Lessons Learned)"
              required
              disabled={role !== 'staf' || campaign.currentStep === 11}
              placeholder="Contoh: Format carousel ringkas lebih sering disimpan audiens..."
              value={lessonsLearned}
              onChange={(e) => setLessonsLearned(e.target.value)}
            />
            <SketchTextarea
              label="Rekomendasi untuk kampanye berikutnya"
              disabled={role !== 'staf' || campaign.currentStep === 11}
              placeholder="Contoh: Siapkan variasi subtitle besar sejak tahap draf..."
              value={nextRecommendations}
              onChange={(e) => setNextRecommendations(e.target.value)}
            />

            {error && (
              <div className="md:col-span-2 text-sm font-bold text-[#EF3D8B]">✎ {error}</div>
            )}

            {role === 'staf' && campaign.currentStep < 11 && (
              <div className="md:col-span-2 flex flex-wrap gap-3 pt-1">
                <SketchButton type="submit" variant="secondary" size="sm">
                  Simpan Evaluasi & Perbarui Laporan
                </SketchButton>
                {campaign.evaluation && (
                  <SketchButton
                    variant="success"
                    size="sm"
                    icon={<Award className="w-4 h-4" strokeWidth={2.8} />}
                    onClick={handleComplete}
                  >
                    Tandai Kampanye Selesai & Arsipkan
                  </SketchButton>
                )}
              </div>
            )}
          </form>
        </SketchCard>
      </div>

      {/* STEP 10 & 11: PRINTABLE REPORT PREVIEW */}
      <div
        className="print-container relative p-5 md:p-8 bg-white border-[3px] border-[#2d2d2d]"
        style={{
          borderRadius: WOBBLY.wobblyMd,
          boxShadow: '6px 6px 0px 0px #2d2d2d',
        }}
      >
        {/* Pink SELESAI Stamp when completed */}
        {(campaign.currentStep === 11 || justStamped) && (
          <div
            className={`absolute top-6 right-6 md:top-8 md:right-8 px-5 py-2 border-4 border-[#EF3D8B] text-[#EF3D8B] font-heading text-2xl md:text-3xl tracking-widest uppercase select-none pointer-events-none ${
              justStamped ? 'stamp-animate' : '-rotate-8'
            }`}
            style={{
              borderRadius: WOBBLY.wobblySm,
              backgroundColor: 'rgba(255, 255, 255, 0.92)',
            }}
          >
            SELESAI
          </div>
        )}

        <div className="border-b-2 border-dashed border-[#2d2d2d] pb-4 mb-5">
          <div className="text-sm font-bold text-[#EF3D8B]">
            LAPORAN RESMI KAMPANYE KEHUMASAN — PENAHUMAS
          </div>
          <h2 className="text-2xl md:text-3xl mt-1">{campaign.name}</h2>
          <p className="text-base text-[#2d2d2d]/80 mt-1">{campaign.description}</p>
          <div className="text-sm text-[#2d2d2d]/70 mt-2 tabular-nums">
            Tanggal Mulai: {formatTanggalSingkat(campaign.createdAt)}
            {campaign.completedAt && ` · Selesai: ${formatTanggalSingkat(campaign.completedAt)}`}
          </div>
        </div>

        {/* Section 1: Tujuan & Audiens */}
        <div className="print-avoid-break mb-6">
          <h3 className="text-xl mb-2 wavy-underline">1. Tujuan, Audiens & Target KPI</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-base">
            <div className="p-3 bg-[#FFFEF3] border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
              <div className="text-xs font-bold text-[#2d2d2d]/70">Tujuan Kampanye</div>
              <div>{campaign.goals.objective || '-'}</div>
            </div>
            <div className="p-3 bg-[#FFFEF3] border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
              <div className="text-xs font-bold text-[#2d2d2d]/70">Segmen Audiens</div>
              <div>
                Usia: {campaign.goals.targetAge} · Minat: {campaign.goals.targetInterests}
              </div>
              <div className="text-sm mt-1">
                Platform: {campaign.goals.targetPlatforms.join(', ')}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Performa vs Target */}
        <div className="print-avoid-break mb-6">
          <h3 className="text-xl mb-2 wavy-underline">2. Ringkasan Performa vs Target KPI</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 tabular-nums">
            <div className="p-3 border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.blue }}>
              <div className="text-xs">Total Jangkauan</div>
              <div className="font-heading text-2xl">{totalReach.toLocaleString('id-ID')}</div>
              <div className="text-xs">Target: {campaign.goals.kpiReach.toLocaleString('id-ID')}/konten</div>
            </div>
            <div className="p-3 border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.green }}>
              <div className="text-xs">Pencapaian KPI ER</div>
              <div className="font-heading text-2xl">{avgKpi}%</div>
              <div className="text-xs">Target ER: {campaign.goals.kpiEngagementRate}%</div>
            </div>
            <div className="p-3 border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.yellow }}>
              <div className="text-xs">Total Klik</div>
              <div className="font-heading text-2xl">{totalClicks.toLocaleString('id-ID')}</div>
              <div className="text-xs">Target: {campaign.goals.kpiClicks}</div>
            </div>
            <div className="p-3 border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.pink }}>
              <div className="text-xs">Total Konten</div>
              <div className="font-heading text-2xl">{campaign.contents.length}</div>
              <div className="text-xs">Terjadwal & Terbit</div>
            </div>
          </div>
        </div>

        {/* Section 3: Kalender & Status Konten */}
        <div className="print-avoid-break mb-6">
          <h3 className="text-xl mb-2 wavy-underline">3. Daftar Konten & Jadwal</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-[#2d2d2d] bg-[#FFFEF3]">
                  <th className="py-2 px-3 text-left">Judul</th>
                  <th className="py-2 px-3 text-left">Platform</th>
                  <th className="py-2 px-3 text-left">Jadwal</th>
                  <th className="py-2 px-3 text-right">Jangkauan</th>
                  <th className="py-2 px-3 text-right">ER</th>
                  <th className="py-2 px-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {campaign.contents.map((item) => (
                  <tr key={item.id} className="border-b border-dashed border-[#2d2d2d]/30">
                    <td className="py-2 px-3 font-bold">{item.title}</td>
                    <td className="py-2 px-3">{item.platform}</td>
                    <td className="py-2 px-3 tabular-nums">
                      {formatTanggalSingkat(item.scheduledDate)} {item.scheduledTime}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums">
                      {item.metrics ? item.metrics.reach.toLocaleString('id-ID') : '-'}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums">
                      {item.metrics ? `${item.metrics.engagementRate}%` : '-'}
                    </td>
                    <td className="py-2 px-3">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 4: Hasil Evaluasi */}
        <div className="print-avoid-break">
          <h3 className="text-xl mb-2 wavy-underline">4. Hasil Evaluasi & Rekomendasi</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-base">
            <div className="p-3 border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
              <div className="font-bold text-sm mb-1">Apa yang berhasil:</div>
              <p>{whatWorked || 'Belum diisi'}</p>
            </div>
            <div className="p-3 border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
              <div className="font-bold text-sm mb-1">Apa yang kurang:</div>
              <p>{whatLacked || 'Belum diisi'}</p>
            </div>
            <div className="p-3 border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
              <div className="font-bold text-sm mb-1">Pelajaran (Lessons Learned):</div>
              <p>{lessonsLearned || 'Belum diisi'}</p>
            </div>
            <div className="p-3 border-2 border-[#2d2d2d]" style={{ borderRadius: WOBBLY.wobblySm }}>
              <div className="font-bold text-sm mb-1">Rekomendasi Berikutnya:</div>
              <p>{nextRecommendations || 'Belum diisi'}</p>
            </div>
          </div>
        </div>

        {campaign.currentStep === 11 && (
          <div className="no-print mt-6 pt-4 border-t-2 border-dashed border-[#2d2d2d] flex justify-end">
            <SketchButton variant="secondary" size="sm" onClick={() => onNavigate('arsip')}>
              Lihat Kampanye di Arsip
            </SketchButton>
          </div>
        )}
      </div>
    </div>
  );
};
