import React, { useState } from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { GRADIENTS, WOBBLY, WORKFLOW_STEPS } from '../config/tokens';
import { Campaign, UserRole } from '../types/penahumas';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';

interface SettingsPageProps {
  role: UserRole;
  onToggleRole: (role: UserRole) => void;
  campaigns: Campaign[];
  onResetSeedData: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  role,
  onToggleRole,
  campaigns,
  onResetSeedData,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const totalContents = campaigns.reduce((sum, c) => sum + c.contents.length, 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 style={{ fontSize: 'clamp(1.75rem, 3.8vw, 2.75rem)' }} className="leading-tight">
          Pengaturan PenaHumas
        </h1>
        <p className="text-base text-[#2d2d2d]/80">
          Kelola peran pengguna aktif, penyimpanan lokal, dan panduan alur kerja kehumasan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Role Switcher Card */}
        <SketchCard variant="blue" stickyLabel="Simulasi Peran Pengguna">
          <div className="flex items-start gap-3 mb-4">
            <span
              className="w-11 h-11 flex items-center justify-center bg-white border-2 border-[#2d2d2d] shrink-0"
              style={{ borderRadius: WOBBLY.wobblyCircle }}
            >
              <ShieldCheck className="w-5 h-5" strokeWidth={2.6} />
            </span>
            <div>
              <p className="text-base">
                Ganti peran tanpa perlu login ulang untuk menguji alur pengajuan dan persetujuan:
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onToggleRole('staf')}
              className="min-h-[56px] p-3 text-left border-2 border-[#2d2d2d] cursor-pointer sketch-pressable"
              style={{
                borderRadius: WOBBLY.wobblySm,
                background: role === 'staf' ? GRADIENTS.yellow : '#FFFFFF',
                boxShadow: role === 'staf' ? '3px 3px 0px 0px #2d2d2d' : 'none',
              }}
            >
              <div className="font-heading text-lg">Staf Humas</div>
              <div className="text-xs text-[#2d2d2d]/80">
                Susun kampanye, kalender, revisi, input metrik, & laporan.
              </div>
            </button>
            <button
              type="button"
              onClick={() => onToggleRole('atasan')}
              className="min-h-[56px] p-3 text-left border-2 border-[#2d2d2d] cursor-pointer sketch-pressable"
              style={{
                borderRadius: WOBBLY.wobblySm,
                background: role === 'atasan' ? GRADIENTS.yellow : '#FFFFFF',
                boxShadow: role === 'atasan' ? '3px 3px 0px 0px #2d2d2d' : 'none',
              }}
            >
              <div className="font-heading text-lg">Atasan</div>
              <div className="text-xs text-[#2d2d2d]/80">
                Setujui atau tolak jadwal dengan catatan wajib, serta lihat laporan.
              </div>
            </button>
          </div>
        </SketchCard>

        {/* LocalStorage & Reset Data Contoh */}
        <SketchCard variant="pink" stickyLabel="Data Lokal (localStorage)">
          <p className="text-base mb-3">
            Seluruh data kampanye dan konten tersimpan otomatis di peramban ini. Saat ini terdapat{' '}
            <strong className="tabular-nums">{campaigns.length} kampanye</strong> dan{' '}
            <strong className="tabular-nums">{totalContents} konten</strong>.
          </p>

          {!confirmReset ? (
            <SketchButton
              variant="warning"
              size="sm"
              icon={<RotateCcw className="w-4 h-4" strokeWidth={2.6} />}
              onClick={() => setConfirmReset(true)}
            >
              Reset Data Contoh
            </SketchButton>
          ) : (
            <div className="p-3 bg-white border-2 border-[#2d2d2d] flex flex-col gap-2" style={{ borderRadius: WOBBLY.wobblySm }}>
              <p className="text-sm font-bold">
                Yakin ingin mengembalikan seluruh data ke contoh awal?
              </p>
              <div className="flex flex-wrap gap-2">
                <SketchButton
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    onResetSeedData();
                    setConfirmReset(false);
                    setResetDone(true);
                    setTimeout(() => setResetDone(false), 3000);
                  }}
                >
                  Ya, Reset Sekarang
                </SketchButton>
                <SketchButton
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmReset(false)}
                >
                  Batal
                </SketchButton>
              </div>
            </div>
          )}

          {resetDone && (
            <p className="mt-3 text-sm font-bold bg-white px-3 py-1.5 border-2 border-[#2d2d2d] inline-block" style={{ borderRadius: WOBBLY.wobblySm }}>
              ✓ Data contoh berhasil dipulihkan!
            </p>
          )}
        </SketchCard>
      </div>

      {/* Ringkasan Alur 11 Langkah */}
      <SketchCard stickyLabel="Panduan Singkat 11 Tahap PenaHumas">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {WORKFLOW_STEPS.map((s) => (
            <div
              key={s.step}
              className="p-3 bg-[#FFFEF3] border-2 border-dashed border-[#2d2d2d]"
              style={{ borderRadius: WOBBLY.wobblySm }}
            >
              <div className="font-heading text-base">
                {s.step}. {s.title}
              </div>
              <p className="text-sm text-[#2d2d2d]/80 mt-0.5">{s.description}</p>
            </div>
          ))}
        </div>
      </SketchCard>
    </div>
  );
};
