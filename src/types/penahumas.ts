export type UserRole = 'staf' | 'atasan';

export type Platform =
  | 'Instagram'
  | 'TikTok'
  | 'X'
  | 'Facebook'
  | 'YouTube'
  | 'LinkedIn'
  | 'Website/Siaran Pers';

export type ContentType = 'Foto' | 'Video' | 'Infografis' | 'Siaran Pers' | 'Artikel';

export type ContentStatus =
  | 'Draft'
  | 'Menunggu Persetujuan'
  | 'Perlu Revisi Jadwal'
  | 'Disetujui'
  | 'Terjadwal'
  | 'Terbit'
  | 'Dipantau'
  | 'Perlu Revisi Konten'
  | 'Diunggah Ulang'
  | 'Target Tercapai'
  | 'Dievaluasi'
  | 'Selesai';

export interface ScheduleRevision {
  round: number;
  note: string;
  date: string; // ISO date string
  reviewer: string;
  previousDate: string;
  previousTime: string;
}

export interface ContentVersion {
  version: number;
  updatedAt: string;
  title: string;
  caption: string;
  scheduledDate: string;
  scheduledTime: string;
  reason: string;
}

export interface ContentMetrics {
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  engagementRate: number; // computed %
  updatedAt: string;
}

export interface ContentItem {
  id: string;
  campaignId: string;
  title: string;
  caption: string;
  platform: Platform;
  type: ContentType;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  pic: string; // Penanggung jawab
  status: ContentStatus;
  scheduleRevisions: ScheduleRevision[];
  contentVersions: ContentVersion[];
  metrics?: ContentMetrics;
  publishedAt?: string;
  contentRevisionNote?: string;
}

// 7 days (0=Senin..6=Minggu) x 24 hours (0..23), values 0-100
export type HeatmapMatrix = number[][];

export type PlatformHeatmapMap = Record<Platform, HeatmapMatrix>;

export interface CampaignGoals {
  objective: string;
  targetAge: string;
  targetInterests: string;
  targetPlatforms: Platform[];
  kpiReach: number;
  kpiEngagementRate: number; // percentage e.g. 4.5
  kpiClicks: number;
}

export interface CampaignEvaluation {
  whatWorked: string;
  whatLacked: string;
  lessonsLearned: string;
  nextRecommendations: string;
  evaluatedAt: string;
  evaluator: string;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  currentStep: number; // 1..11
  goals: CampaignGoals;
  heatmapData: PlatformHeatmapMap;
  contents: ContentItem[];
  evaluation?: CampaignEvaluation;
  completedAt?: string;
}

export interface AppNotification {
  id: string;
  type: 'revision' | 'ready_to_publish' | 'kpi_missed' | 'approval_needed' | 'info';
  title: string;
  message: string;
  campaignId: string;
  contentId?: string;
  targetPage: NavPage;
  read: boolean;
  createdAt: string;
}

export type NavPage =
  | 'beranda'
  | 'kampanye'
  | 'kalender'
  | 'persetujuan'
  | 'performa'
  | 'evaluasi'
  | 'arsip'
  | 'pengaturan';
