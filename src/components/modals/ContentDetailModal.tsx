import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  History,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  UploadCloud,
} from 'lucide-react';
import { CONTENT_TYPES, GRADIENTS, PLATFORMS, WOBBLY } from '../../config/tokens';
import {
  Campaign,
  ContentItem,
  ContentMetrics,
  ContentStatus,
  ContentType,
  Platform,
  UserRole,
} from '../../types/penahumas';
import {
  computeEngagementRate,
  formatHour,
  formatTanggalLengkap,
  formatTanggalSingkat,
  isContentKpiMet,
  isDueToPublish,
  isTimeInGoldenHours,
} from '../../utils/workflow';
import { BottomSheet } from '../ui/BottomSheet';
import { SketchButton } from '../ui/SketchButton';
import { SketchInput, SketchSelect, SketchTextarea } from '../ui/SketchInput';
import { StatusBadge } from '../ui/StatusBadge';

interface ContentDetailModalProps {
  open: boolean;
  onClose: () => void;
  campaign: Campaign | null;
  content: ContentItem | null;
  role: UserRole;
  initialMode?: 'view' | 'reschedule' | 'reject' | 'metrics' | 'revise-content';
  onUpdateContent: (campaignId: string, updated: ContentItem) => void;
  onTransitionStatus: (
    campaignId: string,
    contentId: string,
    nextStatus: ContentStatus,
    extra?: Partial<ContentItem>
  ) => void;
  onGoToEvaluation?: (campaignId: string) => void;
}

export const ContentDetailModal: React.FC<ContentDetailModalProps> = ({
  open,
  onClose,
  campaign,
  content,
  role,
  initialMode = 'view',
  onUpdateContent,
  onTransitionStatus,
  onGoToEvaluation,
}) => {
  const [mode, setMode] = useState<'view' | 'reschedule' | 'reject' | 'metrics' | 'revise-content'>(
    initialMode
  );
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [editPlatform, setEditPlatform] = useState<Platform>('Instagram');
  const [editType, setEditType] = useState<ContentType>('Foto');
  const [editPic, setEditPic] = useState('');
  const [rejectNote, setRejectNote] = useState('');
  const [formError, setFormError] = useState('');

  // Metrics state
  const [reach, setReach] = useState('0');
  const [impressions, setImpressions] = useState('0');
  const [likes, setLikes] = useState('0');
  const [comments, setComments] = useState('0');
  const [shares, setShares] = useState('0');
  const [clicks, setClicks] = useState('0');
  const [revisionReason, setRevisionReason] = useState('');

  useEffect(() => {
    if (content && open) {
      setMode(initialMode);
      setEditDate(content.scheduledDate);
      setEditTime(content.scheduledTime);
      setEditTitle(content.title);
      setEditCaption(content.caption);
      setEditPlatform(content.platform);
      setEditType(content.type);
      setEditPic(content.pic);
      setRejectNote('');
      setRevisionReason('');
      setFormError('');
      setReach(String(content.metrics?.reach ?? 0));
      setImpressions(String(content.metrics?.impressions ?? 0));
      setLikes(String(content.metrics?.likes ?? 0));
      setComments(String(content.metrics?.comments ?? 0));
      setShares(String(content.metrics?.shares ?? 0));
      setClicks(String(content.metrics?.clicks ?? 0));
    }
  }, [content, open, initialMode]);

  if (!campaign || !content) return null;

  const platformMatrix = campaign.heatmapData[editPlatform || content.platform];
  const goldenCheck = isTimeInGoldenHours(
    mode === 'reschedule' || mode === 'revise-content' ? editTime : content.scheduledTime,
    platformMatrix
  );
  const dueNow = isDueToPublish(content);

  const handleSaveReschedule = () => {
    if (!editDate || !editTime) {
      setFormError('Tanggal dan jam tayang wajib diisi.');
      return;
    }
    onUpdateContent(campaign.id, {
      ...content,
      title: editTitle.trim() || content.title,
      caption: editCaption.trim() || content.caption,
      platform: editPlatform,
      type: editType,
      pic: editPic.trim() || content.pic,
      scheduledDate: editDate,
      scheduledTime: editTime,
    });
    setFormError('');
    setMode('view');
  };

  const handleConfirmReject = () => {
    if (rejectNote.trim().length < 5) {
      setFormError('Atasan wajib menulis catatan revisi minimal 5 karakter.');
      return;
    }
    const nextRound = content.scheduleRevisions.length + 1;
    const newRevision = {
      round: nextRound,
      note: rejectNote.trim(),
      date: new Date().toISOString().split('T')[0],
      reviewer: 'Atasan (Kepala Bidang Humas)',
      previousDate: content.scheduledDate,
      previousTime: content.scheduledTime,
    };
    onTransitionStatus(campaign.id, content.id, 'Perlu Revisi Jadwal', {
      scheduleRevisions: [...content.scheduleRevisions, newRevision],
    });
    onClose();
  };

  const handleSaveMetrics = () => {
    const r = Math.max(0, Number(reach) || 0);
    const imp = Math.max(0, Number(impressions) || 0);
    const l = Math.max(0, Number(likes) || 0);
    const c = Math.max(0, Number(comments) || 0);
    const s = Math.max(0, Number(shares) || 0);
    const clk = Math.max(0, Number(clicks) || 0);

    if (r <= 0) {
      setFormError('Jangkauan (Reach) harus lebih dari 0.');
      return;
    }
    const er = computeEngagementRate({
      reach: r,
      likes: l,
      comments: c,
      shares: s,
      clicks: clk,
    });

    const nextMetrics: ContentMetrics = {
      reach: r,
      impressions: Math.max(r, imp),
      likes: l,
      comments: c,
      shares: s,
      clicks: clk,
      engagementRate: er,
      updatedAt: new Date().toISOString().split('T')[0],
    };

    onUpdateContent(campaign.id, {
      ...content,
      metrics: nextMetrics,
    });
    setFormError('');
    setMode('view');
  };

  const handleSaveContentRevision = () => {
    if (!editTitle.trim() || !editCaption.trim()) {
      setFormError('Judul dan caption tidak boleh kosong.');
      return;
    }
    const nextVer = content.contentVersions.length + 1;
    const newVersion = {
      version: nextVer,
      updatedAt: new Date().toISOString().split('T')[0],
      title: editTitle.trim(),
      caption: editCaption.trim(),
      scheduledDate: editDate,
      scheduledTime: editTime,
      reason: revisionReason.trim() || 'Perbaikan naskah & jam tayang untuk dongkrak KPI',
    };

    onTransitionStatus(campaign.id, content.id, 'Diunggah Ulang', {
      title: editTitle.trim(),
      caption: editCaption.trim(),
      scheduledDate: editDate,
      scheduledTime: editTime,
      contentVersions: [...content.contentVersions, newVersion],
    });
    setMode('view');
  };

  const computedPreviewEr = computeEngagementRate({
    reach: Number(reach) || 0,
    likes: Number(likes) || 0,
    comments: Number(comments) || 0,
    shares: Number(shares) || 0,
    clicks: Number(clicks) || 0,
  });

  const kpiMet = isContentKpiMet(content.metrics, campaign.goals);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={content.title}
      subtitle={`${campaign.name} · ${content.platform} (${content.type})`}
      variant={
        content.status === 'Perlu Revisi Jadwal' || content.status === 'Perlu Revisi Konten'
          ? 'pink'
          : content.status === 'Menunggu Persetujuan'
            ? 'yellow'
            : 'blue'
      }
      maxWidthClass="md:max-w-2xl"
    >
      <div className="flex flex-col gap-4">
        {/* Status & Meta Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-dashed border-[#2d2d2d]/35">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={content.status} />
            {dueNow && (
              <span
                className="px-2.5 py-1 text-sm font-bold border-2 border-[#2d2d2d]"
                style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.pink }}
              >
                ⏰ Waktunya Terbit!
              </span>
            )}
          </div>
          <div className="text-sm text-[#2d2d2d]/80 tabular-nums">
            PJ: <strong>{content.pic}</strong> · {formatTanggalSingkat(content.scheduledDate)} ({content.scheduledTime})
          </div>
        </div>

        {/* Golden Hour Warning */}
        {!goldenCheck.isGolden && (
          <div
            className="p-3 border-2 border-[#2d2d2d] flex items-start gap-2.5"
            style={{ borderRadius: WOBBLY.wobblySm, background: GRADIENTS.pink }}
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2.8} />
            <div className="text-sm">
              <strong>Peringatan Jam Tayang:</strong> Pukul{' '}
              <span className="tabular-nums font-bold">
                {mode === 'reschedule' || mode === 'revise-content'
                  ? editTime
                  : content.scheduledTime}
              </span>{' '}
              berada di luar Jam Emas {editPlatform}. Rekomendasi Jam Emas:{' '}
              <strong className="tabular-nums">
                {goldenCheck.goldenHours.map(formatHour).join(', ')}
              </strong>
              .
            </div>
          </div>
        )}

        {/* Mode: VIEW */}
        {mode === 'view' && (
          <>
            <div
              className="p-4 bg-white border-2 border-[#2d2d2d]"
              style={{ borderRadius: WOBBLY.wobblyMd }}
            >
              <div className="text-xs font-bold text-[#2d2d2d]/65 mb-1">Naskah / Caption</div>
              <p className="text-base whitespace-pre-line">{content.caption}</p>
              <div className="mt-3 pt-2 border-t border-dashed border-[#2d2d2d]/25 text-sm text-[#2d2d2d]/80">
                Jadwal Tayang: <strong>{formatTanggalLengkap(content.scheduledDate)}</strong> pukul{' '}
                <strong className="tabular-nums">{content.scheduledTime} WIB</strong>
              </div>
            </div>

            {/* Metrics Summary if available */}
            {content.metrics && (
              <div
                className="p-4 border-2 border-[#2d2d2d]"
                style={{
                  borderRadius: WOBBLY.wobblyMd,
                  background: kpiMet ? GRADIENTS.green : GRADIENTS.yellow,
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-heading text-lg">Ringkasan Performa</span>
                  <span className="text-sm font-bold tabular-nums">
                    ER Aktual: {content.metrics.engagementRate}% (Target: {campaign.goals.kpiEngagementRate}%)
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center tabular-nums">
                  {[
                    ['Jangkauan', content.metrics.reach],
                    ['Impresi', content.metrics.impressions],
                    ['Like', content.metrics.likes],
                    ['Komentar', content.metrics.comments],
                    ['Bagikan', content.metrics.shares],
                    ['Klik', content.metrics.clicks],
                  ].map(([lbl, val]) => (
                    <div
                      key={String(lbl)}
                      className="p-2 bg-white border border-[#2d2d2d]"
                      style={{ borderRadius: WOBBLY.wobblySm }}
                    >
                      <div className="text-xs text-[#2d2d2d]/70">{lbl}</div>
                      <div className="font-bold text-sm">
                        {Number(val).toLocaleString('id-ID')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Schedule Revision History */}
            {content.scheduleRevisions.length > 0 && (
              <div
                className="p-3.5 bg-[#FFFEF3] border-2 border-dashed border-[#2d2d2d]"
                style={{ borderRadius: WOBBLY.wobblySm }}
              >
                <div className="font-heading text-base flex items-center gap-1.5 mb-2">
                  <History className="w-4 h-4" strokeWidth={2.6} />
                  <span>Riwayat Revisi Jadwal ({content.scheduleRevisions.length} putaran)</span>
                </div>
                <div className="flex flex-col gap-2">
                  {content.scheduleRevisions.map((rev) => (
                    <div
                      key={rev.round}
                      className="p-2.5 bg-white border border-[#2d2d2d] text-sm"
                      style={{ borderRadius: WOBBLY.wobblySm }}
                    >
                      <div className="font-bold">
                        Putaran ke-{rev.round} · {formatTanggalSingkat(rev.date)}
                      </div>
                      <p className="mt-0.5">{rev.note}</p>
                      <div className="text-xs text-[#2d2d2d]/70 mt-1 tabular-nums">
                        Jadwal sebelumnya: {formatTanggalSingkat(rev.previousDate)} {rev.previousTime}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Content Version History */}
            {content.contentVersions.length > 0 && (
              <div
                className="p-3.5 bg-[#FFFEF3] border-2 border-dashed border-[#2d2d2d]"
                style={{ borderRadius: WOBBLY.wobblySm }}
              >
                <div className="font-heading text-base mb-2">
                  Riwayat Versi Konten ({content.contentVersions.length} versi)
                </div>
                <div className="flex flex-col gap-2">
                  {content.contentVersions.map((ver) => (
                    <div
                      key={ver.version}
                      className="p-2.5 bg-white border border-[#2d2d2d] text-sm"
                      style={{ borderRadius: WOBBLY.wobblySm }}
                    >
                      <div className="font-bold">
                        Versi {ver.version} · {formatTanggalSingkat(ver.updatedAt)}
                      </div>
                      <div className="text-xs text-[#2d2d2d]/75">{ver.reason}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Role-Aware Workflow Action Controls */}
            <div className="pt-2 border-t-2 border-dashed border-[#2d2d2d] flex flex-col gap-2.5">
              {/* Step 4 & Loop 1: Draft or Perlu Revisi Jadwal */}
              {(content.status === 'Draft' || content.status === 'Perlu Revisi Jadwal') && (
                <>
                  {role === 'staf' ? (
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <SketchButton
                        variant="secondary"
                        size="sm"
                        icon={<CalendarClock className="w-4 h-4" strokeWidth={2.6} />}
                        onClick={() => setMode('reschedule')}
                      >
                        {content.status === 'Perlu Revisi Jadwal'
                          ? 'Revisi Jadwal & Naskah'
                          : 'Ubah / Pindah Jadwal'}
                      </SketchButton>
                      <SketchButton
                        variant="primary"
                        size="sm"
                        icon={<Send className="w-4 h-4" strokeWidth={2.6} />}
                        onClick={() => {
                          onTransitionStatus(campaign.id, content.id, 'Menunggu Persetujuan');
                          onClose();
                        }}
                      >
                        Ajukan Persetujuan Atasan
                      </SketchButton>
                    </div>
                  ) : (
                    <p className="text-sm text-[#2d2d2d]/75 italic">
                      Peran Atasan: Staf Humas sedang menyusun atau merevisi jadwal konten ini.
                    </p>
                  )}
                </>
              )}

              {/* Step 5: Menunggu Persetujuan */}
              {content.status === 'Menunggu Persetujuan' && (
                <>
                  {role === 'atasan' ? (
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <SketchButton
                        variant="success"
                        size="sm"
                        icon={<ThumbsUp className="w-4 h-4" strokeWidth={2.6} />}
                        onClick={() => {
                          onTransitionStatus(campaign.id, content.id, 'Disetujui');
                        }}
                      >
                        Setujui Jadwal
                      </SketchButton>
                      <SketchButton
                        variant="primary"
                        size="sm"
                        icon={<ThumbsDown className="w-4 h-4" strokeWidth={2.6} />}
                        onClick={() => setMode('reject')}
                      >
                        Tolak + Catatan Revisi
                      </SketchButton>
                    </div>
                  ) : (
                    <p className="text-sm text-[#2d2d2d]/75 italic">
                      Menunggu persetujuan Atasan. Ganti peran ke <strong>Atasan</strong> untuk menyetujui atau menolak jadwal.
                    </p>
                  )}
                </>
              )}

              {/* Step 5 -> 6: Disetujui -> Terjadwal */}
              {content.status === 'Disetujui' && role === 'staf' && (
                <SketchButton
                  variant="secondary"
                  size="sm"
                  icon={<CalendarClock className="w-4 h-4" strokeWidth={2.6} />}
                  onClick={() => {
                    onTransitionStatus(campaign.id, content.id, 'Terjadwal');
                  }}
                >
                  Masukkan ke Antrean Terjadwal
                </SketchButton>
              )}

              {/* Step 6: Terjadwal -> Terbit */}
              {content.status === 'Terjadwal' && role === 'staf' && (
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <SketchButton
                    variant="secondary"
                    size="sm"
                    icon={<CalendarClock className="w-4 h-4" strokeWidth={2.6} />}
                    onClick={() => setMode('reschedule')}
                  >
                    Pindah Jadwal
                  </SketchButton>
                  <SketchButton
                    variant="primary"
                    size="sm"
                    icon={<Send className="w-4 h-4" strokeWidth={2.6} />}
                    onClick={() => {
                      onTransitionStatus(campaign.id, content.id, 'Terbit', {
                        publishedAt: new Date().toISOString(),
                      });
                    }}
                  >
                    Tandai Sudah Terbit
                  </SketchButton>
                </div>
              )}

              {/* Step 6 -> 7: Terbit -> Dipantau */}
              {content.status === 'Terbit' && role === 'staf' && (
                <SketchButton
                  variant="secondary"
                  size="sm"
                  icon={<Sparkles className="w-4 h-4" strokeWidth={2.6} />}
                  onClick={() => {
                    onTransitionStatus(campaign.id, content.id, 'Dipantau');
                    setMode('metrics');
                  }}
                >
                  Mulai Pantau & Input Metrik
                </SketchButton>
              )}

              {/* Step 7 & 8: Dipantau or Diunggah Ulang */}
              {(content.status === 'Dipantau' || content.status === 'Diunggah Ulang') &&
                role === 'staf' && (
                  <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
                    {content.status === 'Diunggah Ulang' && (
                      <SketchButton
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          onTransitionStatus(campaign.id, content.id, 'Dipantau');
                        }}
                      >
                        Lanjut Pantau Ulang
                      </SketchButton>
                    )}
                    <SketchButton
                      variant="secondary"
                      size="sm"
                      onClick={() => setMode('metrics')}
                    >
                      Input / Perbarui Metrik
                    </SketchButton>
                    {content.metrics && (
                      <>
                        <SketchButton
                          variant="success"
                          size="sm"
                          icon={<CheckCircle2 className="w-4 h-4" strokeWidth={2.6} />}
                          onClick={() => {
                            onTransitionStatus(campaign.id, content.id, 'Target Tercapai');
                          }}
                        >
                          Target Tercapai
                        </SketchButton>
                        <SketchButton
                          variant="primary"
                          size="sm"
                          icon={<AlertTriangle className="w-4 h-4" strokeWidth={2.6} />}
                          onClick={() => {
                            onTransitionStatus(campaign.id, content.id, 'Perlu Revisi Konten');
                          }}
                        >
                          Perlu Revisi Konten
                        </SketchButton>
                      </>
                    )}
                  </div>
                )}

              {/* Loop 2: Perlu Revisi Konten -> Diunggah Ulang */}
              {content.status === 'Perlu Revisi Konten' && role === 'staf' && (
                <SketchButton
                  variant="primary"
                  size="sm"
                  icon={<UploadCloud className="w-4 h-4" strokeWidth={2.6} />}
                  onClick={() => setMode('revise-content')}
                >
                  Revisi Konten & Unggah Ulang
                </SketchButton>
              )}

              {/* Step 8 -> 9: Target Tercapai */}
              {content.status === 'Target Tercapai' && role === 'staf' && onGoToEvaluation && (
                <SketchButton
                  variant="success"
                  size="sm"
                  onClick={() => {
                    onGoToEvaluation(campaign.id);
                    onClose();
                  }}
                >
                  Lanjut ke Evaluasi Kampanye (Langkah 9)
                </SketchButton>
              )}
            </div>
          </>
        )}

        {/* Mode: RESCHEDULE / EDIT */}
        {mode === 'reschedule' && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <SketchInput
                label="Tanggal Tayang"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                required
              />
              <SketchInput
                label="Jam Tayang (WIB)"
                type="time"
                value={editTime}
                onChange={(e) => setEditTime(e.target.value)}
                helper={`Jam Emas ${editPlatform}: ${goldenCheck.goldenHours.map(formatHour).join(', ')}`}
                required
              />
            </div>

            {(content.status === 'Draft' || content.status === 'Perlu Revisi Jadwal') && (
              <>
                <SketchInput
                  label="Judul Konten"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <SketchSelect
                    label="Platform"
                    value={editPlatform}
                    onChange={(e) => setEditPlatform(e.target.value as Platform)}
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </SketchSelect>
                  <SketchSelect
                    label="Jenis Konten"
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as ContentType)}
                  >
                    {CONTENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </SketchSelect>
                </div>
                <SketchTextarea
                  label="Caption / Naskah"
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                />
              </>
            )}

            {formError && <p className="text-sm font-bold text-[#EF3D8B]">✎ {formError}</p>}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <SketchButton variant="ghost" size="sm" onClick={() => setMode('view')}>
                Batal
              </SketchButton>
              <SketchButton variant="primary" size="sm" onClick={handleSaveReschedule}>
                Simpan Jadwal Baru
              </SketchButton>
            </div>
          </div>
        )}

        {/* Mode: REJECT (ATASAN) */}
        {mode === 'reject' && (
          <div className="flex flex-col gap-3">
            <SketchTextarea
              label="Catatan Revisi Jadwal (Wajib)"
              required
              placeholder="Contoh: Jam 15:00 di luar jam aktif audiens, mohon geser ke pukul 19:00."
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              error={formError}
            />
            <div className="flex flex-col sm:flex-row gap-2.5">
              <SketchButton variant="ghost" size="sm" onClick={() => setMode('view')}>
                Batal
              </SketchButton>
              <SketchButton variant="primary" size="sm" onClick={handleConfirmReject}>
                Kirim Penolakan & Catatan
              </SketchButton>
            </div>
          </div>
        )}

        {/* Mode: INPUT METRICS */}
        {mode === 'metrics' && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <SketchInput
                label="Jangkauan (Reach)"
                type="number"
                inputMode="numeric"
                min={0}
                value={reach}
                onChange={(e) => setReach(e.target.value)}
                required
              />
              <SketchInput
                label="Impresi (Impressions)"
                type="number"
                inputMode="numeric"
                min={0}
                value={impressions}
                onChange={(e) => setImpressions(e.target.value)}
              />
              <SketchInput
                label="Jumlah Like"
                type="number"
                inputMode="numeric"
                min={0}
                value={likes}
                onChange={(e) => setLikes(e.target.value)}
              />
              <SketchInput
                label="Jumlah Komentar"
                type="number"
                inputMode="numeric"
                min={0}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />
              <SketchInput
                label="Jumlah Bagikan (Share)"
                type="number"
                inputMode="numeric"
                min={0}
                value={shares}
                onChange={(e) => setShares(e.target.value)}
              />
              <SketchInput
                label="Jumlah Klik Tautan"
                type="number"
                inputMode="numeric"
                min={0}
                value={clicks}
                onChange={(e) => setClicks(e.target.value)}
              />
            </div>

            <div
              className="p-3 border-2 border-[#2d2d2d] text-sm tabular-nums"
              style={{
                borderRadius: WOBBLY.wobblySm,
                background:
                  computedPreviewEr >= campaign.goals.kpiEngagementRate
                    ? GRADIENTS.green
                    : GRADIENTS.yellow,
              }}
            >
              Engagement Rate Otomatis: <strong>{computedPreviewEr}%</strong> (Target KPI:{' '}
              <strong>{campaign.goals.kpiEngagementRate}%</strong>)
            </div>

            {formError && <p className="text-sm font-bold text-[#EF3D8B]">✎ {formError}</p>}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <SketchButton variant="ghost" size="sm" onClick={() => setMode('view')}>
                Batal
              </SketchButton>
              <SketchButton variant="success" size="sm" onClick={handleSaveMetrics}>
                Simpan Metrik Performa
              </SketchButton>
            </div>
          </div>
        )}

        {/* Mode: REVISE CONTENT & REUPLOAD */}
        {mode === 'revise-content' && (
          <div className="flex flex-col gap-3">
            <SketchInput
              label="Judul Konten Diperbarui"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              required
            />
            <SketchTextarea
              label="Naskah / Caption Baru"
              value={editCaption}
              onChange={(e) => setEditCaption(e.target.value)}
              required
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <SketchInput
                label="Tanggal Unggah Ulang"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
              />
              <SketchInput
                label="Jam Unggah Ulang"
                type="time"
                value={editTime}
                onChange={(e) => setEditTime(e.target.value)}
              />
            </div>
            <SketchInput
              label="Catatan Perubahan Versi"
              placeholder="Mis. Perkuat hook pembuka dan tambah CTA tautan"
              value={revisionReason}
              onChange={(e) => setRevisionReason(e.target.value)}
            />
            {formError && <p className="text-sm font-bold text-[#EF3D8B]">✎ {formError}</p>}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <SketchButton variant="ghost" size="sm" onClick={() => setMode('view')}>
                Batal
              </SketchButton>
              <SketchButton variant="primary" size="sm" onClick={handleSaveContentRevision}>
                Simpan Versi & Unggah Ulang
              </SketchButton>
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
