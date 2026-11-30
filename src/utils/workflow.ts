import { DAYS_FULL } from '../config/tokens';
import {
  AppNotification,
  Campaign,
  CampaignGoals,
  ContentItem,
  ContentMetrics,
  ContentStatus,
  HeatmapMatrix,
  Platform,
  UserRole,
} from '../types/penahumas';

// Strict State Machine Transition Table
const ALLOWED_TRANSITIONS: Record<ContentStatus, ContentStatus[]> = {
  Draft: ['Menunggu Persetujuan'],
  'Menunggu Persetujuan': ['Disetujui', 'Perlu Revisi Jadwal'],
  'Perlu Revisi Jadwal': ['Menunggu Persetujuan'],
  Disetujui: ['Terjadwal'],
  Terjadwal: ['Terbit'],
  Terbit: ['Dipantau'],
  Dipantau: ['Target Tercapai', 'Perlu Revisi Konten'],
  'Perlu Revisi Konten': ['Diunggah Ulang'],
  'Diunggah Ulang': ['Dipantau'],
  'Target Tercapai': ['Dievaluasi'],
  Dievaluasi: ['Selesai'],
  Selesai: [],
};

export function canTransition(
  from: ContentStatus,
  to: ContentStatus,
  role: UserRole
): { allowed: boolean; reason?: string } {
  if (!ALLOWED_TRANSITIONS[from]?.includes(to)) {
    return {
      allowed: false,
      reason: `Tidak dapat melompat tahap dari "${from}" ke "${to}".`,
    };
  }

  // Role-based authorization
  const atasanOnlyTargets: ContentStatus[] = ['Disetujui', 'Perlu Revisi Jadwal'];
  if (atasanOnlyTargets.includes(to) && role !== 'atasan') {
    return {
      allowed: false,
      reason: 'Hanya Atasan yang dapat menyetujui atau menolak jadwal.',
    };
  }

  if (!atasanOnlyTargets.includes(to) && role !== 'staf') {
    return {
      allowed: false,
      reason: 'Aksi ini khusus untuk peran Staf Humas.',
    };
  }

  return { allowed: true };
}

export function calculateGoldenHours(matrix: HeatmapMatrix): number[] {
  if (!matrix || matrix.length === 0) return [9, 12, 19, 20];
  const hourScores = Array.from({ length: 24 }, (_, hour) => {
    let sum = 0;
    for (let day = 0; day < 7; day++) {
      sum += matrix[day]?.[hour] ?? 0;
    }
    return { hour, avg: sum / 7 };
  });

  return hourScores
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 4)
    .map((h) => h.hour)
    .sort((a, b) => a - b);
}

export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

export function isTimeInGoldenHours(
  scheduledTime: string,
  matrix: HeatmapMatrix
): { isGolden: boolean; goldenHours: number[] } {
  const goldenHours = calculateGoldenHours(matrix);
  const hourPart = parseInt(scheduledTime.split(':')[0] || '0', 10);
  return {
    isGolden: goldenHours.includes(hourPart),
    goldenHours,
  };
}

export function computeEngagementRate(metrics: {
  reach: number;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
}): number {
  if (!metrics.reach || metrics.reach <= 0) return 0;
  const interactions = metrics.likes + metrics.comments + metrics.shares + metrics.clicks;
  return Number(((interactions / metrics.reach) * 100).toFixed(2));
}

export function isContentKpiMet(
  metrics: ContentMetrics | undefined,
  goals: CampaignGoals
): boolean {
  if (!metrics) return false;
  return metrics.engagementRate >= goals.kpiEngagementRate;
}

export function isDueToPublish(item: ContentItem, now: Date = new Date()): boolean {
  if (item.status !== 'Terjadwal') return false;
  if (!item.scheduledDate || !item.scheduledTime) return false;
  const scheduled = new Date(`${item.scheduledDate}T${item.scheduledTime}:00`);
  if (isNaN(scheduled.getTime())) return false;
  return scheduled.getTime() <= now.getTime();
}

export function getCampaignAverageKpi(campaign: Campaign): number {
  const monitored = campaign.contents.filter((c) => c.metrics && c.metrics.reach > 0);
  if (monitored.length === 0) return 0;
  const avgEr =
    monitored.reduce((acc, c) => acc + (c.metrics?.engagementRate ?? 0), 0) /
    monitored.length;
  const target = Math.max(campaign.goals.kpiEngagementRate, 0.1);
  return Math.min(150, Math.round((avgEr / target) * 100));
}

export function deriveSuggestedStep(campaign: Campaign): number {
  if (campaign.completedAt || campaign.currentStep === 11) return 11;
  if (campaign.evaluation && campaign.currentStep >= 10) return 10;
  if (campaign.evaluation) return 9;
  const contents = campaign.contents;
  if (contents.length === 0) {
    if (!campaign.goals.objective.trim()) return 2;
    return Math.max(campaign.currentStep, 3);
  }
  const hasAchieved = contents.some(
    (c) =>
      c.status === 'Target Tercapai' ||
      c.status === 'Dievaluasi' ||
      c.status === 'Selesai'
  );
  const hasMonitoredOrRevision = contents.some(
    (c) =>
      c.status === 'Dipantau' ||
      c.status === 'Perlu Revisi Konten' ||
      c.status === 'Diunggah Ulang'
  );
  const hasPublishedOrScheduled = contents.some(
    (c) => c.status === 'Disetujui' || c.status === 'Terjadwal' || c.status === 'Terbit'
  );
  const hasPendingOrRev = contents.some(
    (c) => c.status === 'Menunggu Persetujuan' || c.status === 'Perlu Revisi Jadwal'
  );

  if (campaign.currentStep >= 9) return campaign.currentStep;
  if (hasAchieved) return Math.max(campaign.currentStep, 8);
  if (hasMonitoredOrRevision) return Math.max(campaign.currentStep, 7);
  if (hasPublishedOrScheduled) return Math.max(campaign.currentStep, 6);
  if (hasPendingOrRev) return Math.max(campaign.currentStep, 5);
  return Math.max(campaign.currentStep, 4);
}

export function buildNotificationsFromCampaigns(
  campaigns: Campaign[],
  readIds: string[]
): AppNotification[] {
  const list: AppNotification[] = [];
  const now = new Date();

  campaigns.forEach((camp) => {
    if (camp.currentStep === 11) return;
    camp.contents.forEach((item) => {
      if (item.status === 'Perlu Revisi Jadwal') {
        const id = `notif-rev-sched-${item.id}-${item.scheduleRevisions.length}`;
        list.push({
          id,
          type: 'revision',
          title: `Jadwal "${item.title}" ditolak`,
          message:
            item.scheduleRevisions[item.scheduleRevisions.length - 1]?.note ||
            'Perlu revisi jadwal tayang oleh Staf.',
          campaignId: camp.id,
          contentId: item.id,
          targetPage: 'kalender',
          read: readIds.includes(id),
          createdAt:
            item.scheduleRevisions[item.scheduleRevisions.length - 1]?.date ||
            camp.createdAt,
        });
      }

      if (item.status === 'Menunggu Persetujuan') {
        const id = `notif-approve-${item.id}`;
        list.push({
          id,
          type: 'approval_needed',
          title: `Butuh persetujuan: "${item.title}"`,
          message: `${item.platform} · ${formatTanggalSingkat(item.scheduledDate)} ${item.scheduledTime}`,
          campaignId: camp.id,
          contentId: item.id,
          targetPage: 'persetujuan',
          read: readIds.includes(id),
          createdAt: camp.createdAt,
        });
      }

      if (isDueToPublish(item, now)) {
        const id = `notif-due-${item.id}`;
        list.push({
          id,
          type: 'ready_to_publish',
          title: `"${item.title}" siap terbit!`,
          message: `Jadwal ${item.platform} (${item.scheduledTime}) sudah tiba. Tandai sudah terbit.`,
          campaignId: camp.id,
          contentId: item.id,
          targetPage: 'performa',
          read: readIds.includes(id),
          createdAt: `${item.scheduledDate}T${item.scheduledTime}:00`,
        });
      }

      if (
        item.status === 'Perlu Revisi Konten' ||
        (item.status === 'Dipantau' &&
          item.metrics &&
          !isContentKpiMet(item.metrics, camp.goals))
      ) {
        const id = `notif-kpi-${item.id}`;
        list.push({
          id,
          type: 'kpi_missed',
          title: `Target KPI "${item.title}" belum tercapai`,
          message: `ER aktual ${item.metrics?.engagementRate ?? 0}% vs target ${camp.goals.kpiEngagementRate}%. Perlu revisi konten.`,
          campaignId: camp.id,
          contentId: item.id,
          targetPage: 'performa',
          read: readIds.includes(id),
          createdAt: item.metrics?.updatedAt || camp.createdAt,
        });
      }
    });
  });

  return list;
}

const BULAN_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const BULAN_PANJANG = [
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

export function formatTanggalSingkat(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  const monthIdx = parseInt(m, 10) - 1;
  return `${parseInt(d, 10)} ${BULAN_ID[monthIdx] || m} ${y}`;
}

export function formatTanggalLengkap(dateStr: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (isNaN(d.getTime())) return dateStr;
  const dayIdx = (d.getDay() + 6) % 7; // Monday = 0
  return `${DAYS_FULL[dayIdx]}, ${d.getDate()} ${BULAN_PANJANG[d.getMonth()]} ${d.getFullYear()}`;
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(dateStr: string, offset: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + offset);
  return toISODate(d);
}

export function getStartOfWeekMonday(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  const day = (d.getDay() + 6) % 7; // 0 = Mon
  d.setDate(d.getDate() - day);
  return toISODate(d);
}

export function getMonthGridDates(year: number, monthIndex: number): {
  date: string;
  inMonth: boolean;
}[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday-first
  const startDate = new Date(year, monthIndex, 1 - startOffset);
  const cells: { date: string; inMonth: boolean }[] = [];
  for (let i = 0; i < 42; i++) {
    const cur = new Date(startDate);
    cur.setDate(startDate.getDate() + i);
    cells.push({
      date: toISODate(cur),
      inMonth: cur.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function getPlatformCountSummary(contents: ContentItem[]): Record<Platform, number> {
  const counts = {
    Instagram: 0,
    TikTok: 0,
    X: 0,
    Facebook: 0,
    YouTube: 0,
    LinkedIn: 0,
    'Website/Siaran Pers': 0,
  } as Record<Platform, number>;

  contents.forEach((c) => {
    counts[c.platform] = (counts[c.platform] || 0) + 1;
  });
  return counts;
}
