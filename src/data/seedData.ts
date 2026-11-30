import { Campaign, HeatmapMatrix, Platform, PlatformHeatmapMap } from '../types/penahumas';
import { addDays, computeEngagementRate, toISODate } from '../utils/workflow';

export function buildPlatformHeatmap(peakHours: number[], weekendBoost = 0): HeatmapMatrix {
  return Array.from({ length: 7 }, (_, day) =>
    Array.from({ length: 24 }, (_, hour) => {
      let base = 14;
      if (hour >= 7 && hour <= 22) base = 36;
      if (hour >= 0 && hour <= 5) base = 8;

      if (peakHours.includes(hour)) {
        base = 82 + ((day + hour) % 16);
      } else if (peakHours.some((p) => Math.abs(p - hour) === 1)) {
        base = 60 + ((day * 3 + hour) % 18);
      } else if (hour >= 11 && hour <= 14) {
        base = 52 + ((day + hour) % 14);
      }

      if (day >= 5) {
        base = Math.min(99, Math.max(5, base + weekendBoost));
      }
      return Math.min(100, Math.max(5, base));
    })
  );
}

export function createDefaultHeatmapMap(): PlatformHeatmapMap {
  return {
    Instagram: buildPlatformHeatmap([12, 18, 19, 20], 6),
    TikTok: buildPlatformHeatmap([12, 19, 20, 21], 10),
    X: buildPlatformHeatmap([8, 12, 17, 20], -5),
    Facebook: buildPlatformHeatmap([9, 13, 19, 20], 4),
    YouTube: buildPlatformHeatmap([16, 19, 20, 21], 8),
    LinkedIn: buildPlatformHeatmap([8, 9, 12, 17], -18),
    'Website/Siaran Pers': buildPlatformHeatmap([9, 10, 11, 14], -22),
  };
}

export function createInitialCampaigns(): Campaign[] {
  const today = toISODate(new Date());
  const yesterday = addDays(today, -1);
  const twoDaysAgo = addDays(today, -2);
  const threeDaysAgo = addDays(today, -3);
  const tomorrow = addDays(today, 1);
  const inTwoDays = addDays(today, 2);
  const inThreeDays = addDays(today, 3);
  const inFourDays = addDays(today, 4);

  const metrics1 = {
    reach: 28400,
    impressions: 41200,
    likes: 1120,
    comments: 145,
    shares: 210,
    clicks: 380,
    engagementRate: 0,
    updatedAt: yesterday,
  };
  metrics1.engagementRate = computeEngagementRate(metrics1); // ~6.53%

  const metrics2 = {
    reach: 19500,
    impressions: 24800,
    likes: 340,
    comments: 28,
    shares: 34,
    clicks: 95,
    engagementRate: 0,
    updatedAt: yesterday,
  };
  metrics2.engagementRate = computeEngagementRate(metrics2); // ~2.55% (below 4.5% target)

  const metrics3 = {
    reach: 34200,
    impressions: 51000,
    likes: 1640,
    comments: 215,
    shares: 390,
    clicks: 610,
    engagementRate: 0,
    updatedAt: twoDaysAgo,
  };
  metrics3.engagementRate = computeEngagementRate(metrics3); // ~8.35%

  const metricsArchived1 = {
    reach: 45200,
    impressions: 68900,
    likes: 2340,
    comments: 318,
    shares: 590,
    clicks: 1120,
    engagementRate: 0,
    updatedAt: addDays(today, -14),
  };
  metricsArchived1.engagementRate = computeEngagementRate(metricsArchived1);

  const metricsArchived2 = {
    reach: 38900,
    impressions: 54100,
    likes: 1890,
    comments: 204,
    shares: 412,
    clicks: 870,
    engagementRate: 0,
    updatedAt: addDays(today, -11),
  };
  metricsArchived2.engagementRate = computeEngagementRate(metricsArchived2);

  const defaultHeatmaps = createDefaultHeatmapMap();

  return [
    {
      id: 'camp-literasi-2026',
      name: 'Kampanye Literasi Digital Publik 2026',
      description:
        'Edukasi keamanan siber keluarga, cek fakta hoaks, dan etika bermedia sosial bagi masyarakat luas.',
      createdAt: addDays(today, -10),
      currentStep: 6,
      goals: {
        objective:
          'Meningkatkan kesadaran publik mengenai verifikasi informasi dan keamanan data pribadi di media sosial.',
        targetAge: '18–45 tahun (Pelajar, Orang Tua, Pekerja Muda)',
        targetInterests: 'Teknologi praktis, parenting digital, berita daerah, layanan publik',
        targetPlatforms: ['Instagram', 'TikTok', 'X', 'Website/Siaran Pers'],
        kpiReach: 25000,
        kpiEngagementRate: 4.5,
        kpiClicks: 300,
      },
      heatmapData: defaultHeatmaps,
      contents: [
        {
          id: 'cnt-101',
          campaignId: 'camp-literasi-2026',
          title: 'Infografis: 5 Cara Cepat Cek Hoaks Sebelum Sebar',
          caption:
            'Jangan asal klik bagikan! Simak 5 langkah praktis memastikan kebenaran kabar yang masuk ke grup WhatsApp keluarga. Simpan & bagikan ke orang tersayang.',
          platform: 'Instagram',
          type: 'Infografis',
          scheduledDate: twoDaysAgo,
          scheduledTime: '19:00',
          pic: 'Nadia Pratama',
          status: 'Target Tercapai',
          publishedAt: `${twoDaysAgo}T19:05:00`,
          scheduleRevisions: [],
          contentVersions: [
            {
              version: 1,
              updatedAt: addDays(today, -5),
              title: 'Infografis: 5 Cara Cepat Cek Hoaks Sebelum Sebar',
              caption:
                'Jangan asal klik bagikan! Simak 5 langkah praktis memastikan kebenaran kabar yang masuk ke grup WhatsApp keluarga.',
              scheduledDate: twoDaysAgo,
              scheduledTime: '19:00',
              reason: 'Versi awal terbit',
            },
          ],
          metrics: metrics1,
        },
        {
          id: 'cnt-102',
          campaignId: 'camp-literasi-2026',
          title: 'Video Pendek: Modus Penipuan Link Undangan Palsu',
          caption:
            'Waspada file APK berkedok undangan atau resi paket! Tonton simulasi 45 detik ini agar akun perbankan dan pesan Anda tetap aman.',
          platform: 'TikTok',
          type: 'Video',
          scheduledDate: yesterday,
          scheduledTime: '20:00',
          pic: 'Raka Wijaya',
          status: 'Perlu Revisi Konten',
          publishedAt: `${yesterday}T20:02:00`,
          contentRevisionNote:
            'Hook 3 detik pertama kurang kuat dan teks terlalu kecil di layar ponsel; tingkatkan kontras subtitle dan tambah ajakan klik tautan panduan.',
          scheduleRevisions: [],
          contentVersions: [
            {
              version: 1,
              updatedAt: addDays(today, -4),
              title: 'Video Pendek: Modus Penipuan Link Undangan Palsu',
              caption:
                'Waspada file APK berkedok undangan atau resi paket! Tonton simulasi 45 detik ini.',
              scheduledDate: yesterday,
              scheduledTime: '20:00',
              reason: 'Tayangan perdana',
            },
          ],
          metrics: metrics2,
        },
        {
          id: 'cnt-103',
          campaignId: 'camp-literasi-2026',
          title: 'Siaran Pers: Peluncuran Klinik Aduan Digital Daerah',
          caption:
            'Pemerintah daerah resmi membuka kanal konsultasi literasi digital dan pendampingan keamanan siber warga secara gratis setiap hari kerja.',
          platform: 'Website/Siaran Pers',
          type: 'Siaran Pers',
          scheduledDate: today,
          scheduledTime: '08:00',
          pic: 'Sinta Dewi',
          status: 'Terjadwal',
          scheduleRevisions: [],
          contentVersions: [],
        },
        {
          id: 'cnt-104',
          campaignId: 'camp-literasi-2026',
          title: 'Utas X: Kamus Istilah Keamanan Akun untuk Pemula',
          caption:
            'Apa bedanya 2FA, phishing, dan password manager? Yuk kenali istilah dasar keamanan digital dalam utas ringan berikut ini.',
          platform: 'X',
          type: 'Artikel',
          scheduledDate: tomorrow,
          scheduledTime: '12:00',
          pic: 'Raka Wijaya',
          status: 'Menunggu Persetujuan',
          scheduleRevisions: [],
          contentVersions: [],
        },
        {
          id: 'cnt-105',
          campaignId: 'camp-literasi-2026',
          title: 'Carousel Foto: Tips Password Kuat Tapi Mudah Diingat',
          caption:
            'Masih pakai tanggal lahir jadi kata sandi? Coba trik frasa sandi 3 kata unik yang jauh lebih kebal dari peretasan.',
          platform: 'Instagram',
          type: 'Foto',
          scheduledDate: inTwoDays,
          scheduledTime: '15:00', // di luar jam emas IG (12, 18, 19, 20)
          pic: 'Nadia Pratama',
          status: 'Perlu Revisi Jadwal',
          scheduleRevisions: [
            {
              round: 1,
              note: 'Jam 15:00 di luar Jam Emas Instagram (19:00–20:00) dan bertabrakan dengan rilis berita harian. Mohon geser ke pukul 19:00.',
              date: yesterday,
              reviewer: 'Kepala Bidang Humas',
              previousDate: inTwoDays,
              previousTime: '15:00',
            },
          ],
          contentVersions: [],
        },
        {
          id: 'cnt-106',
          campaignId: 'camp-literasi-2026',
          title: 'Poster Digital: Jadwal Webinar Orang Tua Bijak Gawai',
          caption:
            'Catat tanggalnya! Diskusi interaktif mendampingi anak menggunakan gawai secara sehat bersama psikolog dan pegiat literasi.',
          platform: 'Facebook',
          type: 'Foto',
          scheduledDate: inThreeDays,
          scheduledTime: '19:00',
          pic: 'Sinta Dewi',
          status: 'Draft',
          scheduleRevisions: [],
          contentVersions: [],
        },
      ],
    },
    {
      id: 'camp-layanan-terpadu',
      name: 'Festival Layanan Terpadu & Hari Pelanggan',
      description:
        'Publikasi rangkaian stan pelayanan publik keliling, perizinan kilat, dan konsultasi warga di alun-alun kota.',
      createdAt: addDays(today, -8),
      currentStep: 7,
      goals: {
        objective:
          'Mendorong kehadiran minimal 2.000 warga di lokasi festival serta meningkatkan kunjungan portal antrean daring.',
        targetAge: '22–55 tahun (Pelaku UMKM, Warga Umum)',
        targetInterests: 'Layanan publik, UMKM, administrasi kependudukan, acara kota',
        targetPlatforms: ['Instagram', 'Facebook', 'YouTube', 'Website/Siaran Pers'],
        kpiReach: 20000,
        kpiEngagementRate: 5.0,
        kpiClicks: 450,
      },
      heatmapData: defaultHeatmaps,
      contents: [
        {
          id: 'cnt-201',
          campaignId: 'camp-layanan-terpadu',
          title: 'Video Teaser: 12 Layanan Publik dalam Satu Halaman',
          caption:
            'Urus dokumen kependudukan, izin usaha mikro, hingga cek kesehatan gratis dalam satu kunjungan akhir pekan ini!',
          platform: 'Instagram',
          type: 'Video',
          scheduledDate: threeDaysAgo,
          scheduledTime: '18:00',
          pic: 'Nadia Pratama',
          status: 'Dipantau',
          publishedAt: `${threeDaysAgo}T18:00:00`,
          scheduleRevisions: [],
          contentVersions: [],
          metrics: metrics3,
        },
        {
          id: 'cnt-202',
          campaignId: 'camp-layanan-terpadu',
          title: 'Artikel Panduan: Syarat Dokumen yang Perlu Dibawa',
          caption:
            'Biar antrean makin cepat, pastikan fotokopi KK, KTP digital, dan berkas pendukung sudah siap sebelum datang ke lokasi.',
          platform: 'Website/Siaran Pers',
          type: 'Artikel',
          scheduledDate: inFourDays,
          scheduledTime: '10:00',
          pic: 'Sinta Dewi',
          status: 'Menunggu Persetujuan',
          scheduleRevisions: [],
          contentVersions: [],
        },
      ],
    },
    {
      id: 'camp-beasiswa-arsip',
      name: 'Sosialisasi Program Beasiswa Daerah 2026',
      description:
        'Kampanye informasi pendaftaran beasiswa prestasi dan bantuan biaya kuliah bagi mahasiswa asal daerah.',
      createdAt: addDays(today, -30),
      currentStep: 11,
      completedAt: addDays(today, -5),
      goals: {
        objective:
          'Menjaring pendaftar beasiswa dari seluruh kecamatan secara merata dengan tingkat pemahaman syarat yang tinggi.',
        targetAge: '17–24 tahun (Siswa SMA/SMK, Mahasiswa)',
        targetInterests: 'Pendidikan, beasiswa, kampus, pengembangan diri',
        targetPlatforms: ['Instagram', 'TikTok', 'YouTube'],
        kpiReach: 30000,
        kpiEngagementRate: 5.5,
        kpiClicks: 750,
      },
      heatmapData: defaultHeatmaps,
      contents: [
        {
          id: 'cnt-301',
          campaignId: 'camp-beasiswa-arsip',
          title: 'Infografis Alur Pendaftaran Beasiswa 2026',
          caption:
            'Cukup 4 langkah unggah berkas secara daring! Cek linimasa seleksi dan pastikan tidak melewati batas waktu.',
          platform: 'Instagram',
          type: 'Infografis',
          scheduledDate: addDays(today, -16),
          scheduledTime: '19:00',
          pic: 'Nadia Pratama',
          status: 'Selesai',
          publishedAt: `${addDays(today, -16)}T19:00:00`,
          scheduleRevisions: [],
          contentVersions: [],
          metrics: metricsArchived1,
        },
        {
          id: 'cnt-302',
          campaignId: 'camp-beasiswa-arsip',
          title: 'Video Tanya Jawab Alumni Penerima Beasiswa',
          caption:
            'Dengarkan cerita Kak Bagas tentang tips menulis esai motivasi yang lolos seleksi tahun lalu.',
          platform: 'TikTok',
          type: 'Video',
          scheduledDate: addDays(today, -12),
          scheduledTime: '20:00',
          pic: 'Raka Wijaya',
          status: 'Selesai',
          publishedAt: `${addDays(today, -12)}T20:00:00`,
          scheduleRevisions: [],
          contentVersions: [],
          metrics: metricsArchived2,
        },
      ],
      evaluation: {
        whatWorked:
          'Konten tanya jawab alumni dan infografis alur pendaftaran di Jam Emas (19.00–20.00) mendongkrak jumlah klik tautan hingga 142% di atas target.',
        whatLacked:
          'Informasi untuk pelajar di wilayah kepulauan sempat terlambat menyebar karena belum menyertakan versi teks ringan untuk kanal WhatsApp Komunitas.',
        lessonsLearned:
          'Format video vertikal berdurasi di bawah 60 detik dengan teks besar terbukti menghasilkan simpanan (save) dan bagikan (share) tertinggi.',
        nextRecommendations:
          'Sediakan paket materi siaran ringkas khusus mitra media lokal dan grup komunitas sejak hari pertama peluncuran.',
        evaluatedAt: addDays(today, -6),
        evaluator: 'Nadia Pratama (Staf Humas)',
      },
    },
  ];
}

export const DEFAULT_PLATFORMS_CHECKLIST: Platform[] = [
  'Instagram',
  'TikTok',
  'X',
  'Facebook',
  'YouTube',
  'LinkedIn',
  'Website/Siaran Pers',
];
