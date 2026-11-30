import { ContentStatus, ContentType, Platform } from '../types/penahumas';

export const COLORS = {
  paper: '#FFFEF3',
  dots: '#E0E8FA',
  ink: '#2d2d2d',
  card: '#FFFFFF',
  muted: '#E0E8FA',
  accentPink: '#EF3D8B',
  accentBlue: '#61D0F0',
  accentYellow: '#FFE26F',
  accentGreen: '#B5ED79',
  lightGreen: '#E8F7D0',
} as const;

export const GRADIENTS = {
  pink: 'linear-gradient(to bottom, #FFFFFF, #EF3D8B)',
  yellow: 'linear-gradient(to bottom, #FFFEF3, #FFE26F)',
  green: 'linear-gradient(to bottom, #E8F7D0, #B5ED79)',
  blue: 'linear-gradient(to bottom, #E0E8FA, #61D0F0)',
  solidPink: '#EF3D8B',
  solidYellow: '#FFE26F',
  solidGreen: '#B5ED79',
  solidBlue: '#61D0F0',
} as const;

export type PastelVariant = 'pink' | 'yellow' | 'green' | 'blue' | 'default';

export const WOBBLY = {
  wobbly: '255px 15px 225px 15px / 15px 225px 15px 255px',
  wobblyMd: '15px 225px 15px 255px / 255px 15px 225px 15px',
  wobblySm: '185px 12px 195px 14px / 14px 195px 12px 185px',
  wobblyAlt: '225px 25px 195px 18px / 20px 210px 22px 240px',
  wobblyTop: '28px 220px 0px 0px / 24px 18px 0px 0px',
  wobblyCircle: '58% 42% 47% 53% / 44% 55% 45% 56%',
} as const;

export const SHADOWS = {
  mobile: '3px 3px 0px 0px #2d2d2d',
  standard: '4px 4px 0px 0px #2d2d2d',
  strong: '8px 8px 0px 0px #2d2d2d',
  hover: '2px 2px 0px 0px #2d2d2d',
  soft: '3px 3px 0px 0px rgba(45, 45, 45, 0.14)',
} as const;

export const BREAKPOINTS = {
  mobileMax: 767,
  tabletMin: 768,
  tabletMax: 1023,
  desktopMin: 1024,
  wideMin: 1280,
} as const;

export const PLATFORMS: Platform[] = [
  'Instagram',
  'TikTok',
  'X',
  'Facebook',
  'YouTube',
  'LinkedIn',
  'Website/Siaran Pers',
];

export const PLATFORM_SHORT: Record<Platform, string> = {
  Instagram: 'IG',
  TikTok: 'TikTok',
  X: 'X',
  Facebook: 'FB',
  YouTube: 'YT',
  LinkedIn: 'LinkedIn',
  'Website/Siaran Pers': 'Web/Pers',
};

export const CONTENT_TYPES: ContentType[] = [
  'Foto',
  'Video',
  'Infografis',
  'Siaran Pers',
  'Artikel',
];

export const DAYS_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
export const DAYS_FULL = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export type FlowchartNodeType = 'start' | 'process' | 'decision' | 'io' | 'end';

export interface WorkflowStepMeta {
  step: number;
  title: string;
  shortTitle: string;
  description: string;
  nodeType: FlowchartNodeType;
}

export const WORKFLOW_STEPS: WorkflowStepMeta[] = [
  {
    step: 1,
    title: 'Mulai Kampanye Baru',
    shortTitle: 'Mulai',
    description: 'Inisiasi proyek atau kampanye konten kehumasan.',
    nodeType: 'start',
  },
  {
    step: 2,
    title: 'Tentukan Tujuan & Audiens',
    shortTitle: 'Tujuan & KPI',
    description: 'Tetapkan tujuan, segmen audiens, platform, dan target KPI.',
    nodeType: 'io',
  },
  {
    step: 3,
    title: 'Analisis Jam Aktif Audiens',
    shortTitle: 'Jam Aktif',
    description: 'Petakan jam aktif per platform untuk temukan Jam Emas.',
    nodeType: 'process',
  },
  {
    step: 4,
    title: 'Susun Kalender Konten',
    shortTitle: 'Kalender',
    description: 'Buat draf konten & atur jadwal tayang di kalender.',
    nodeType: 'process',
  },
  {
    step: 5,
    title: 'Disetujui oleh Atasan?',
    shortTitle: 'Persetujuan',
    description: 'Atasan menyetujui jadwal atau meminta revisi jadwal.',
    nodeType: 'decision',
  },
  {
    step: 6,
    title: 'Terbitkan Sesuai Jadwal',
    shortTitle: 'Terbitkan',
    description: 'Publikasikan konten terjadwal tepat pada waktunya.',
    nodeType: 'process',
  },
  {
    step: 7,
    title: 'Pantau Performa Konten',
    shortTitle: 'Pantau KPI',
    description: 'Catat jangkauan, impresi, interaksi, dan klik.',
    nodeType: 'io',
  },
  {
    step: 8,
    title: 'Performa Baik? Target Tercapai?',
    shortTitle: 'Cek Target',
    description: 'Bandingkan metrik dengan KPI; revisi konten bila perlu.',
    nodeType: 'decision',
  },
  {
    step: 9,
    title: 'Evaluasi Kampanye',
    shortTitle: 'Evaluasi',
    description: 'Catat hal berhasil, kekurangan, dan pelajaran.',
    nodeType: 'process',
  },
  {
    step: 10,
    title: 'Buat Laporan Kampanye',
    shortTitle: 'Laporan',
    description: 'Susun ringkasan siap cetak PDF atau salin.',
    nodeType: 'io',
  },
  {
    step: 11,
    title: 'Selesai & Arsip',
    shortTitle: 'Selesai',
    description: 'Kampanye ditandai selesai dengan stempel arsip.',
    nodeType: 'end',
  },
];

export interface StatusStyleMeta {
  label: string;
  background: string;
  borderStyle: 'solid' | 'dashed';
  rotateDesktop: string;
  rotateTablet: string;
  rotateMobile: string;
  symbol: string;
}

export const STATUS_META: Record<ContentStatus, StatusStyleMeta> = {
  Draft: {
    label: 'Draft',
    background: '#E0E8FA',
    borderStyle: 'solid',
    rotateDesktop: '-1.2deg',
    rotateTablet: '-0.8deg',
    rotateMobile: '-0.5deg',
    symbol: '✎',
  },
  'Menunggu Persetujuan': {
    label: 'Menunggu Persetujuan',
    background: GRADIENTS.yellow,
    borderStyle: 'solid',
    rotateDesktop: '1.1deg',
    rotateTablet: '0.8deg',
    rotateMobile: '0.5deg',
    symbol: '⏳',
  },
  'Perlu Revisi Jadwal': {
    label: 'Perlu Revisi Jadwal',
    background: GRADIENTS.pink,
    borderStyle: 'solid',
    rotateDesktop: '-1.5deg',
    rotateTablet: '-1deg',
    rotateMobile: '-0.6deg',
    symbol: '↩',
  },
  Disetujui: {
    label: 'Disetujui',
    background: GRADIENTS.green,
    borderStyle: 'solid',
    rotateDesktop: '1deg',
    rotateTablet: '0.7deg',
    rotateMobile: '0.4deg',
    symbol: '✓',
  },
  Terjadwal: {
    label: 'Terjadwal',
    background: GRADIENTS.blue,
    borderStyle: 'solid',
    rotateDesktop: '-0.8deg',
    rotateTablet: '-0.5deg',
    rotateMobile: '-0.3deg',
    symbol: '◷',
  },
  Terbit: {
    label: 'Terbit',
    background: GRADIENTS.blue,
    borderStyle: 'solid',
    rotateDesktop: '0.9deg',
    rotateTablet: '0.6deg',
    rotateMobile: '0.3deg',
    symbol: '★',
  },
  Dipantau: {
    label: 'Dipantau',
    background: GRADIENTS.blue,
    borderStyle: 'solid',
    rotateDesktop: '-1deg',
    rotateTablet: '-0.7deg',
    rotateMobile: '-0.4deg',
    symbol: '◔',
  },
  'Perlu Revisi Konten': {
    label: 'Perlu Revisi Konten',
    background: GRADIENTS.pink,
    borderStyle: 'solid',
    rotateDesktop: '1.4deg',
    rotateTablet: '1deg',
    rotateMobile: '0.5deg',
    symbol: '✎',
  },
  'Diunggah Ulang': {
    label: 'Diunggah Ulang',
    background: GRADIENTS.blue,
    borderStyle: 'solid',
    rotateDesktop: '-0.9deg',
    rotateTablet: '-0.6deg',
    rotateMobile: '-0.3deg',
    symbol: '↻',
  },
  'Target Tercapai': {
    label: 'Target Tercapai',
    background: GRADIENTS.green,
    borderStyle: 'solid',
    rotateDesktop: '1.2deg',
    rotateTablet: '0.8deg',
    rotateMobile: '0.5deg',
    symbol: '✦',
  },
  Dievaluasi: {
    label: 'Dievaluasi',
    background: COLORS.lightGreen,
    borderStyle: 'dashed',
    rotateDesktop: '-0.7deg',
    rotateTablet: '-0.5deg',
    rotateMobile: '-0.3deg',
    symbol: '✓',
  },
  Selesai: {
    label: 'Selesai',
    background: GRADIENTS.green,
    borderStyle: 'solid',
    rotateDesktop: '1.1deg',
    rotateTablet: '0.7deg',
    rotateMobile: '0.4deg',
    symbol: '✔',
  },
};
