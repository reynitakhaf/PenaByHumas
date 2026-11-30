import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Plus,
  Send,
} from 'lucide-react';
import {
  CONTENT_TYPES,
  GRADIENTS,
  PLATFORMS,
  WOBBLY,
  WORKFLOW_STEPS,
} from '../config/tokens';
import { useBreakpoint } from '../hooks/useBreakpoint';
import {
  Campaign,
  CampaignGoals,
  ContentItem,
  ContentStatus,
  ContentType,
  NavPage,
  Platform,
  UserRole,
} from '../types/penahumas';
import {
  calculateGoldenHours,
  formatHour,
  formatTanggalSingkat,
  isDueToPublish,
  isTimeInGoldenHours,
  toISODate,
} from '../utils/workflow';
import { HeatmapSketch } from '../components/charts/HeatmapSketch';
import { EmptyState } from '../components/ui/EmptyState';
import { ResponsiveTable, TableColumn } from '../components/ui/ResponsiveTable';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { SketchInput, SketchSelect, SketchTextarea } from '../components/ui/SketchInput';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Stepper11 } from '../components/ui/Stepper11';

interface CampaignsPageProps {
  campaigns: Campaign[];
  selectedCampaignId: string;
  onSelectCampaignId: (id: string) => void;
  activeStepView: number;
  onChangeStepView: (step: number) => void;
  role: UserRole;
  searchQuery: string;
  onUpdateCampaign: (updated: Campaign) => void;
  onAddContent: (campaignId: string, item: ContentItem) => void;
  onTransitionStatus: (
    campaignId: string,
    contentId: string,
    nextStatus: ContentStatus,
    extra?: Partial<ContentItem>
  ) => void;
  onOpenContent: (campaign: Campaign, content: ContentItem) => void;
  onNewCampaign: () => void;
  onNavigate: (page: NavPage) => void;
}

export const CampaignsPage: React.FC<CampaignsPageProps> = ({
  campaigns,
  selectedCampaignId,
  onSelectCampaignId,
  activeStepView,
  onChangeStepView,
  role,
  searchQuery,
  onUpdateCampaign,
  onAddContent,
  onTransitionStatus,
  onOpenContent,
  onNewCampaign,
  onNavigate,
}) => {
  const { isMobile } = useBreakpoint();
  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return campaigns;
    return campaigns.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.contents.some((item) => item.title.toLowerCase().includes(q))
    );
  }, [campaigns, searchQuery]);

  const campaign =
    filteredCampaigns.find((c) => c.id === selectedCampaignId) ||
    filteredCampaigns[0] ||
    campaigns[0];

  // Step 2: Goals & Audience wizard state (for mobile wizard)
  const [goalWizardPage, setGoalWizardPage] = useState<1 | 2>(1);
  const [goalsDraft, setGoalsDraft] = useState<CampaignGoals | null>(null);
  const [goalSavedBanner, setGoalSavedBanner] = useState(false);
  const [goalError, setGoalError] = useState('');

  // Step 3: Heatmap platform selection
  const [heatmapPlatform, setHeatmapPlatform] = useState<Platform>('Instagram');

  // Step 4: Add content form state
  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newPlatform, setNewPlatform] = useState<Platform>('Instagram');
  const [newType, setNewType] = useState<ContentType>('Infografis');
  const [newDate, setNewDate] = useState(toISODate(new Date()));
  const [newTime, setNewTime] = useState('19:00');
  const [newPic, setNewPic] = useState('Nadia Pratama');
  const [contentFormError, setContentFormError] = useState('');

  // Sync goalsDraft when campaign changes
  React.useEffect(() => {
    if (campaign) {
      setGoalsDraft(campaign.goals);
      setGoalSavedBanner(false);
      setGoalError('');
      setGoalWizardPage(1);
    }
  }, [campaign?.id]);

  if (!campaign) {
    return (
      <EmptyState
        emoji="📁"
        title="Belum ada kampanye ditemukan"
        description="Coba kata kunci pencarian lain atau buat kampanye kehumasan baru."
        actionLabel={role === 'staf' ? 'Buat Kampanye Baru' : undefined}
        onAction={role === 'staf' ? onNewCampaign : undefined}
      />
    );
  }

  const currentGoals = goalsDraft || campaign.goals;
  const activeStepMeta =
    WORKFLOW_STEPS.find((s) => s.step === activeStepView) || WORKFLOW_STEPS[0];

  const handleSaveGoals = () => {
    if (!currentGoals.objective.trim()) {
      setGoalError('Tujuan kampanye wajib diisi agar alur dapat berlanjut.');
      return;
    }
    if (currentGoals.targetPlatforms.length === 0) {
      setGoalError('Pilih minimal satu platform target.');
      return;
    }
    setGoalError('');
    onUpdateCampaign({
      ...campaign,
      goals: currentGoals,
      currentStep: Math.max(campaign.currentStep, 3),
    });
    setGoalSavedBanner(true);
    setTimeout(() => setGoalSavedBanner(false), 3000);
  };

  const handleToggleTargetPlatform = (p: Platform) => {
    const exists = currentGoals.targetPlatforms.includes(p);
    const next = exists
      ? currentGoals.targetPlatforms.filter((item) => item !== p)
      : [...currentGoals.targetPlatforms, p];
    setGoalsDraft({ ...currentGoals, targetPlatforms: next });
  };

  const handleUpdateHeatmapCell = (
    platform: Platform,
    day: number,
    hour: number,
    val: number
  ) => {
    const prevMatrix = campaign.heatmapData[platform];
    const nextMatrix = prevMatrix.map((row, rIdx) =>
      rIdx === day ? row.map((cell, cIdx) => (cIdx === hour ? val : cell)) : row
    );
    onUpdateCampaign({
      ...campaign,
      heatmapData: {
        ...campaign.heatmapData,
        [platform]: nextMatrix,
      },
    });
  };

  const newContentGoldenCheck = isTimeInGoldenHours(
    newTime,
    campaign.heatmapData[newPlatform]
  );

  const handleCreateContent = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim().length < 3) {
      setContentFormError('Judul konten minimal 3 karakter.');
      return;
    }
    if (!newDate || !newTime) {
      setContentFormError('Tanggal dan jam tayang wajib diisi.');
      return;
    }

    const item: ContentItem = {
      id: `cnt-${Date.now()}`,
      campaignId: campaign.id,
      title: newTitle.trim(),
      caption: newCaption.trim() || 'Draft naskah konten kehumasan.',
      platform: newPlatform,
      type: newType,
      scheduledDate: newDate,
      scheduledTime: newTime,
      pic: newPic.trim() || 'Staf Humas',
      status: 'Draft',
      scheduleRevisions: [],
      contentVersions: [],
    };

    onAddContent(campaign.id, item);
    setNewTitle('');
    setNewCaption('');
    setContentFormError('');
  };

  const contentColumns: TableColumn<ContentItem>[] = [
    {
      key: 'title',
      header: 'Judul Konten',
      render: (row) => (
        <div className="min-w-[180px]">
          <div className="font-bold">{row.title}</div>
          <div className="text-xs text-[#2d2d2d]/70">
            {row.platform} · {row.type} · PJ: {row.pic}
          </div>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Jadwal Tayang',
      render: (row) => {
        const g = isTimeInGoldenHours(row.scheduledTime, campaign.heatmapData[row.platform]);
        return (
          <div className="tabular-nums whitespace-nowrap">
            <div>{formatTanggalSingkat(row.scheduledDate)}</div>
            <div className="text-xs flex items-center gap-1">
              <span>{row.scheduledTime} WIB</span>
              {!g.isGolden && (
                <span className="text-[#EF3D8B] font-bold" title="Di luar Jam Emas">
                  ⚠ Luar Jam Emas
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={row.status} />
          {isDueToPublish(row) && (
            <span className="text-xs font-bold text-[#EF3D8B]">⏰ Waktunya Terbit!</span>
          )}
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Aksi',
      align: 'right',
      render: (row) => (
        <SketchButton
          variant="secondary"
          size="sm"
          onClick={() => onOpenContent(campaign, row)}
        >
          Buka
        </SketchButton>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Campaign Picker */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3.8vw, 2.75rem)' }} className="leading-tight">
            Kampanye & Alur Kerja
          </h1>
          <p className="text-base text-[#2d2d2d]/80">
            Ikuti 11 langkah berurutan dari perencanaan hingga laporan arsip.
          </p>
        </div>
        {role === 'staf' && (
          <SketchButton
            variant="primary"
            size="sm"
            icon={<Plus className="w-5 h-5" strokeWidth={3} />}
            onClick={onNewCampaign}
          >
            Kampanye Baru
          </SketchButton>
        )}
      </div>

      {/* Campaign Tabs */}
      <div className="flex flex-wrap gap-2">
        {filteredCampaigns.map((c) => {
          const active = c.id === campaign.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                onSelectCampaignId(c.id);
                onChangeStepView(c.currentStep);
              }}
              className="min-h-[48px] px-4 py-2 border-2 border-[#2d2d2d] text-left cursor-pointer sketch-pressable"
              style={{
                borderRadius: WOBBLY.wobblySm,
                background: active ? GRADIENTS.yellow : '#FFFFFF',
                boxShadow: active ? '3px 3px 0px 0px #2d2d2d' : 'none',
                fontWeight: active ? 700 : 400,
              }}
            >
              <div className="text-base leading-tight">{c.name}</div>
              <div className="text-xs text-[#2d2d2d]/75">
                Langkah {c.currentStep}/11 · {c.contents.length} konten
              </div>
            </button>
          );
        })}
      </div>

      {/* 11-Step Stepper */}
      <Stepper11
        currentStep={campaign.currentStep}
        activeViewStep={activeStepView}
        onSelectStep={onChangeStepView}
      />

      {/* Step Workspace Header */}
      <SketchCard
        variant={
          activeStepMeta.nodeType === 'decision'
            ? 'yellow'
            : activeStepMeta.nodeType === 'start' || activeStepMeta.nodeType === 'end'
              ? 'green'
              : activeStepMeta.nodeType === 'io'
                ? 'blue'
                : 'pink'
        }
        shadow="hard"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold">
              Langkah {activeStepMeta.step} dari 11
            </div>
            <h2 className="text-2xl md:text-3xl leading-tight">{activeStepMeta.title}</h2>
            <p className="text-base text-[#2d2d2d]/85 mt-1">{activeStepMeta.description}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            {activeStepView > 1 && (
              <SketchButton
                variant="ghost"
                size="sm"
                icon={<ArrowLeft className="w-4 h-4" strokeWidth={2.6} />}
                onClick={() => onChangeStepView(activeStepView - 1)}
              >
                Sebelumnya
              </SketchButton>
            )}
            {activeStepView < 11 && (
              <SketchButton
                variant="secondary"
                size="sm"
                icon={<ArrowRight className="w-4 h-4" strokeWidth={2.6} />}
                onClick={() => onChangeStepView(activeStepView + 1)}
              >
                Langkah {activeStepView + 1}
              </SketchButton>
            )}
          </div>
        </div>
      </SketchCard>

      {/* STEP 1: MULAI */}
      {activeStepView === 1 && (
        <SketchCard stickyLabel="Ringkasan Inisiasi Kampanye">
          <div className="flex flex-col gap-3">
            <div className="text-xl font-heading">{campaign.name}</div>
            <p className="text-base">{campaign.description}</p>
            <div className="text-sm text-[#2d2d2d]/75">
              Dibuat pada: {formatTanggalSingkat(campaign.createdAt)}
            </div>
            <div className="pt-2">
              <SketchButton
                variant="primary"
                size="sm"
                onClick={() => onChangeStepView(2)}
              >
                Lanjut ke Langkah 2: Tujuan & Audiens
              </SketchButton>
            </div>
          </div>
        </SketchCard>
      )}

      {/* STEP 2: TUJUAN, AUDIENS & KPI */}
      {activeStepView === 2 && (
        <SketchCard stickyLabel="Form Tujuan, Audiens & Target KPI">
          {role !== 'staf' && (
            <p className="mb-3 p-3 bg-[#FFFEF3] border-2 border-dashed border-[#2d2d2d] text-sm">
              Mode baca (Atasan): hanya Staf Humas yang dapat mengubah tujuan & target KPI.
            </p>
          )}

          {/* Mobile: 2-step wizard; Tablet/Desktop: 2-column form */}
          <div className="flex flex-col gap-4">
            {(!isMobile || goalWizardPage === 1) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <SketchTextarea
                    label="Tujuan Kampanye"
                    required
                    disabled={role !== 'staf'}
                    value={currentGoals.objective}
                    onChange={(e) =>
                      setGoalsDraft({ ...currentGoals, objective: e.target.value })
                    }
                    placeholder="Contoh: Meningkatkan partisipasi warga dalam layanan digital..."
                  />
                </div>
                <SketchInput
                  label="Target Usia Audiens"
                  disabled={role !== 'staf'}
                  value={currentGoals.targetAge}
                  onChange={(e) =>
                    setGoalsDraft({ ...currentGoals, targetAge: e.target.value })
                  }
                />
                <SketchInput
                  label="Minat / Segmen Audiens"
                  disabled={role !== 'staf'}
                  value={currentGoals.targetInterests}
                  onChange={(e) =>
                    setGoalsDraft({ ...currentGoals, targetInterests: e.target.value })
                  }
                />
              </div>
            )}

            {(!isMobile || goalWizardPage === 2) && (
              <div className="flex flex-col gap-4">
                <div>
                  <div className="text-base md:text-lg font-bold mb-2">
                    Platform Target <span className="text-[#EF3D8B]">*</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {PLATFORMS.map((p) => {
                      const checked = currentGoals.targetPlatforms.includes(p);
                      return (
                        <button
                          key={p}
                          type="button"
                          disabled={role !== 'staf'}
                          onClick={() => handleToggleTargetPlatform(p)}
                          className="min-h-[44px] px-3 py-1.5 border-2 border-[#2d2d2d] flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                          style={{
                            borderRadius: WOBBLY.wobblySm,
                            background: checked ? GRADIENTS.green : '#FFFFFF',
                          }}
                        >
                          {checked && <Check className="w-4 h-4" strokeWidth={3} />}
                          <span>{p}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <SketchInput
                    label="Target Jangkauan (Reach)"
                    type="number"
                    inputMode="numeric"
                    disabled={role !== 'staf'}
                    value={currentGoals.kpiReach}
                    onChange={(e) =>
                      setGoalsDraft({
                        ...currentGoals,
                        kpiReach: Number(e.target.value) || 0,
                      })
                    }
                  />
                  <SketchInput
                    label="Target Engagement Rate (%)"
                    type="number"
                    step="0.1"
                    inputMode="decimal"
                    disabled={role !== 'staf'}
                    value={currentGoals.kpiEngagementRate}
                    onChange={(e) =>
                      setGoalsDraft({
                        ...currentGoals,
                        kpiEngagementRate: Number(e.target.value) || 0,
                      })
                    }
                  />
                  <SketchInput
                    label="Target Jumlah Klik"
                    type="number"
                    inputMode="numeric"
                    disabled={role !== 'staf'}
                    value={currentGoals.kpiClicks}
                    onChange={(e) =>
                      setGoalsDraft({
                        ...currentGoals,
                        kpiClicks: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              </div>
            )}

            {goalError && <p className="text-sm font-bold text-[#EF3D8B]">✎ {goalError}</p>}
            {goalSavedBanner && (
              <div
                className="p-3 border-2 border-[#2d2d2d] text-sm font-bold"
                style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.green }}
              >
                ✓ Tujuan & target KPI tersimpan! Silakan lanjut ke Langkah 3.
              </div>
            )}

            {/* Wizard / Save Buttons */}
            {isMobile ? (
              <div className="sticky bottom-20 z-10 pt-2 flex gap-2">
                {goalWizardPage === 2 && (
                  <SketchButton
                    variant="ghost"
                    size="sm"
                    fullWidth
                    onClick={() => setGoalWizardPage(1)}
                  >
                    Kembali
                  </SketchButton>
                )}
                {goalWizardPage === 1 ? (
                  <SketchButton
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={() => setGoalWizardPage(2)}
                  >
                    Lanjut ke KPI & Platform
                  </SketchButton>
                ) : (
                  role === 'staf' && (
                    <SketchButton
                      variant="primary"
                      size="sm"
                      fullWidth
                      onClick={handleSaveGoals}
                    >
                      Simpan & Lanjut Langkah 3
                    </SketchButton>
                  )
                )}
              </div>
            ) : (
              role === 'staf' && (
                <div className="flex flex-wrap gap-3 pt-2">
                  <SketchButton variant="primary" size="sm" onClick={handleSaveGoals}>
                    Simpan Tujuan & KPI
                  </SketchButton>
                  <SketchButton
                    variant="secondary"
                    size="sm"
                    onClick={() => onChangeStepView(3)}
                  >
                    Lanjut ke Langkah 3 (Jam Aktif)
                  </SketchButton>
                </div>
              )
            )}
          </div>
        </SketchCard>
      )}

      {/* STEP 3: ANALISIS JAM AKTIF AUDIENS */}
      {activeStepView === 3 && (
        <div className="flex flex-col gap-4">
          <HeatmapSketch
            heatmapData={campaign.heatmapData}
            selectedPlatform={heatmapPlatform}
            onSelectPlatform={setHeatmapPlatform}
            onUpdateCell={role === 'staf' ? handleUpdateHeatmapCell : undefined}
            readOnly={role !== 'staf'}
          />
          {role === 'staf' && (
            <div className="flex justify-end">
              <SketchButton
                variant="primary"
                size="sm"
                onClick={() => {
                  onUpdateCampaign({
                    ...campaign,
                    currentStep: Math.max(campaign.currentStep, 4),
                  });
                  onChangeStepView(4);
                }}
              >
                Gunakan Jam Emas & Lanjut Susun Kalender
              </SketchButton>
            </div>
          )}
        </div>
      )}

      {/* STEP 4 & 5: SUSUN KALENDER KONTEN & PENGAJUAN PERSETUJUAN */}
      {(activeStepView === 4 || activeStepView === 5) && (
        <div className="flex flex-col gap-5">
          {role === 'staf' && activeStepView === 4 && (
            <SketchCard stickyLabel="Tambah Konten Baru ke Kalender">
              <form onSubmit={handleCreateContent} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SketchInput
                    label="Judul Konten"
                    required
                    placeholder="Contoh: Infografis Jadwal Layanan Akhir Pekan"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                  <SketchInput
                    label="Penanggung Jawab"
                    value={newPic}
                    onChange={(e) => setNewPic(e.target.value)}
                  />
                  <SketchSelect
                    label="Platform"
                    value={newPlatform}
                    onChange={(e) => setNewPlatform(e.target.value as Platform)}
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </SketchSelect>
                  <SketchSelect
                    label="Jenis Konten"
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as ContentType)}
                  >
                    {CONTENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </SketchSelect>
                  <SketchInput
                    label="Tanggal Tayang"
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                  <SketchInput
                    label="Jam Tayang (WIB)"
                    type="time"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    helper={`Jam Emas ${newPlatform}: ${calculateGoldenHours(
                      campaign.heatmapData[newPlatform]
                    )
                      .map(formatHour)
                      .join(', ')}`}
                  />
                </div>

                <SketchTextarea
                  label="Caption / Naskah Konten"
                  value={newCaption}
                  onChange={(e) => setNewCaption(e.target.value)}
                  placeholder="Tulis draf naskah atau poin utama yang akan disampaikan..."
                />

                {!newContentGoldenCheck.isGolden && (
                  <div
                    className="p-3 border-2 border-[#2d2d2d] flex items-start gap-2 text-sm"
                    style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.pink }}
                  >
                    <AlertTriangle className="w-5 h-5 shrink-0" strokeWidth={2.6} />
                    <span>
                      Jam <strong>{newTime}</strong> berada di luar Jam Emas {newPlatform}.
                      Pertimbangkan pukul{' '}
                      <strong className="tabular-nums">
                        {newContentGoldenCheck.goldenHours.map(formatHour).join(', ')}
                      </strong>{' '}
                      agar jangkauan lebih optimal.
                    </span>
                  </div>
                )}

                {contentFormError && (
                  <p className="text-sm font-bold text-[#EF3D8B]">✎ {contentFormError}</p>
                )}

                <div className="flex flex-wrap gap-3">
                  <SketchButton
                    type="submit"
                    variant="primary"
                    size="sm"
                    icon={<Plus className="w-4 h-4" strokeWidth={2.8} />}
                  >
                    Simpan ke Daftar Konten
                  </SketchButton>
                  <SketchButton
                    variant="secondary"
                    size="sm"
                    icon={<CalendarDays className="w-4 h-4" strokeWidth={2.6} />}
                    onClick={() => onNavigate('kalender')}
                  >
                    Lihat di Kalender Penuh
                  </SketchButton>
                </div>
              </form>
            </SketchCard>
          )}

          {/* Content Table */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-xl">Daftar Konten ({campaign.contents.length})</h3>
              {role === 'atasan' && (
                <SketchButton
                  variant="warning"
                  size="sm"
                  onClick={() => onNavigate('persetujuan')}
                >
                  Buka Antrean Persetujuan
                </SketchButton>
              )}
            </div>
            <ResponsiveTable
              data={campaign.contents}
              columns={contentColumns}
              keyExtractor={(row) => row.id}
              onRowClick={(row) => onOpenContent(campaign, row)}
              emptyState={
                <EmptyState
                  emoji="🗓️"
                  title="Belum ada konten di kampanye ini"
                  description="Tambahkan konten pertamamu di formulir di atas untuk mulai menyusun jadwal."
                />
              }
            />
          </div>
        </div>
      )}

      {/* STEP 6: TERBITKAN SESUAI JADWAL */}
      {activeStepView === 6 && (
        <SketchCard stickyLabel="Antrean Terbit Konten Disetujui">
          {campaign.contents.filter(
            (c) => c.status === 'Disetujui' || c.status === 'Terjadwal' || c.status === 'Terbit'
          ).length === 0 ? (
            <EmptyState
              emoji="🚀"
              title="Belum ada konten siap terbit"
              description="Ajukan draf konten dan dapatkan persetujuan Atasan terlebih dahulu."
            />
          ) : (
            <div className="flex flex-col gap-3">
              {campaign.contents
                .filter(
                  (c) =>
                    c.status === 'Disetujui' || c.status === 'Terjadwal' || c.status === 'Terbit'
                )
                .map((item) => {
                  const due = isDueToPublish(item);
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 bg-[#FFFEF3] border-2 border-[#2d2d2d] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      style={{ borderRadius: WOBBLY.wobblySm }}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <StatusBadge status={item.status} />
                          {due && (
                            <span
                              className="px-2 py-0.5 text-xs font-bold border border-[#2d2d2d]"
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
                        {item.status === 'Disetujui' && role === 'staf' && (
                          <SketchButton
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              onTransitionStatus(campaign.id, item.id, 'Terjadwal')
                            }
                          >
                            Jadwalkan
                          </SketchButton>
                        )}
                        {item.status === 'Terjadwal' && role === 'staf' && (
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
                        <SketchButton
                          variant="ghost"
                          size="sm"
                          onClick={() => onOpenContent(campaign, item)}
                        >
                          Detail
                        </SketchButton>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </SketchCard>
      )}

      {/* STEP 7 & 8: PANTAU PERFORMA & CEK TARGET */}
      {(activeStepView === 7 || activeStepView === 8) && (
        <SketchCard stickyLabel="Pemantauan Metrik & Evaluasi Target KPI">
          <p className="text-base mb-4">
            Target Kampanye: Jangkauan{' '}
            <strong className="tabular-nums">
              {campaign.goals.kpiReach.toLocaleString('id-ID')}
            </strong>{' '}
            · Engagement Rate{' '}
            <strong className="tabular-nums">{campaign.goals.kpiEngagementRate}%</strong> · Klik{' '}
            <strong className="tabular-nums">{campaign.goals.kpiClicks}</strong>
          </p>
          <ResponsiveTable
            data={campaign.contents}
            columns={contentColumns}
            keyExtractor={(r) => r.id}
            onRowClick={(r) => onOpenContent(campaign, r)}
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <SketchButton variant="primary" size="sm" onClick={() => onNavigate('performa')}>
              Buka Dasbor Grafik & Input Metrik
            </SketchButton>
            <SketchButton variant="secondary" size="sm" onClick={() => onChangeStepView(9)}>
              Lanjut ke Langkah 9 (Evaluasi)
            </SketchButton>
          </div>
        </SketchCard>
      )}

      {/* STEP 9, 10, 11: REDIRECT TO EVALUASI & LAPORAN */}
      {activeStepView >= 9 && (
        <SketchCard variant="green" stickyLabel="Tahap Akhir: Evaluasi, Laporan & Arsip">
          <p className="text-base mb-4">
            Kampanye ini siap untuk tahap evaluasi, pencetakan laporan PDF, dan pengarsipan dengan
            stempel SELESAI.
          </p>
          <div className="flex flex-wrap gap-3">
            <SketchButton variant="primary" size="sm" onClick={() => onNavigate('evaluasi')}>
              Buka Halaman Evaluasi & Laporan
            </SketchButton>
            {campaign.currentStep === 11 && (
              <SketchButton variant="secondary" size="sm" onClick={() => onNavigate('arsip')}>
                Lihat di Arsip Selesai
              </SketchButton>
            )}
          </div>
        </SketchCard>
      )}
    </div>
  );
};
