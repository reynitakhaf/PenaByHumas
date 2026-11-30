import React, { useState } from 'react';
import { FolderPlus } from 'lucide-react';
import { createDefaultHeatmapMap } from '../../data/seedData';
import { Campaign } from '../../types/penahumas';
import { toISODate } from '../../utils/workflow';
import { BottomSheet } from '../ui/BottomSheet';
import { SketchButton } from '../ui/SketchButton';
import { SketchInput, SketchTextarea } from '../ui/SketchInput';

interface NewCampaignModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (campaign: Campaign) => void;
}

export const NewCampaignModal: React.FC<NewCampaignModalProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      setError('Nama kampanye minimal 3 karakter.');
      return;
    }

    const newCampaign: Campaign = {
      id: `camp-${Date.now()}`,
      name: name.trim(),
      description:
        description.trim() || 'Kampanye komunikasi dan publikasi kehumasan terbaru.',
      createdAt: toISODate(new Date()),
      currentStep: 2, // Automatically advances from Step 1 (Mulai) to Step 2 (Tujuan & Audiens)
      goals: {
        objective: '',
        targetAge: '18–45 tahun',
        targetInterests: 'Informasi publik, layanan masyarakat',
        targetPlatforms: ['Instagram', 'TikTok'],
        kpiReach: 15000,
        kpiEngagementRate: 4.5,
        kpiClicks: 250,
      },
      heatmapData: createDefaultHeatmapMap(),
      contents: [],
    };

    onCreate(newCampaign);
    setName('');
    setDescription('');
    setError('');
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Langkah 1: Mulai Kampanye Baru"
      subtitle="Buat proyek konten kehumasan sebelum menentukan tujuan & jadwal"
      variant="green"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <SketchInput
          label="Nama Kampanye / Proyek Konten"
          required
          placeholder="Contoh: Sosialisasi Pelayanan Publik Digital 2026"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError('');
          }}
          error={error}
        />

        <SketchTextarea
          label="Deskripsi Singkat"
          placeholder="Jelaskan konteks atau tema utama kampanye kehumasan ini..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />

        <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-2">
          <SketchButton variant="ghost" size="sm" onClick={onClose}>
            Batal
          </SketchButton>
          <SketchButton
            type="submit"
            variant="primary"
            size="sm"
            icon={<FolderPlus className="w-4 h-4" strokeWidth={2.8} />}
          >
            Mulai & Lanjut Langkah 2
          </SketchButton>
        </div>
      </form>
    </BottomSheet>
  );
};
