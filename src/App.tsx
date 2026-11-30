import React, { useEffect, useMemo, useState } from 'react';
import { GRADIENTS, WOBBLY } from './config/tokens';
import { createInitialCampaigns } from './data/seedData';
import { useBreakpoint } from './hooks/useBreakpoint';
import {
  AppNotification,
  Campaign,
  CampaignEvaluation,
  ContentItem,
  ContentStatus,
  NavPage,
  UserRole,
} from './types/penahumas';
import {
  buildNotificationsFromCampaigns,
  canTransition,
  deriveSuggestedStep,
  toISODate,
} from './utils/workflow';
import { BottomTabBar } from './components/layout/BottomTabBar';
import { NotificationCenter } from './components/layout/NotificationCenter';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { ContentDetailModal } from './components/modals/ContentDetailModal';
import { NewCampaignModal } from './components/modals/NewCampaignModal';
import { ApprovalQueuePage } from './pages/ApprovalQueuePage';
import { ArchivePage } from './pages/ArchivePage';
import { CalendarPage } from './pages/CalendarPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { DashboardPage } from './pages/DashboardPage';
import { EvaluationReportPage } from './pages/EvaluationReportPage';
import { PerformancePage } from './pages/PerformancePage';
import { SettingsPage } from './pages/SettingsPage';

const STORAGE_KEYS = {
  campaigns: 'penahumas_campaigns_v1',
  role: 'penahumas_role_v1',
  readNotifs: 'penahumas_read_notifs_v1',
} as const;

const PAGE_TITLES: Record<NavPage, string> = {
  beranda: 'Beranda',
  kampanye: 'Kampanye',
  kalender: 'Kalender Konten',
  persetujuan: 'Antrean Persetujuan',
  performa: 'Pantau Performa',
  evaluasi: 'Evaluasi & Laporan',
  arsip: 'Arsip Selesai',
  pengaturan: 'Pengaturan',
};

export default function App() {
  const { isMobile, isDesktop } = useBreakpoint();

  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.campaigns);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to seed data
    }
    return createInitialCampaigns();
  });

  const [role, setRole] = useState<UserRole>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.role);
      if (raw === 'atasan' || raw === 'staf') return raw;
    } catch {
      // ignore
    }
    return 'staf';
  });

  const [readNotifIds, setReadNotifIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.readNotifs);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  });

  const [activePage, setActivePage] = useState<NavPage>('beranda');
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(
    () => campaigns[0]?.id || ''
  );
  const [activeStepView, setActiveStepView] = useState<number>(
    () => campaigns[0]?.currentStep || 1
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [newCampaignOpen, setNewCampaignOpen] = useState(false);

  const [modalContentRef, setModalContentRef] = useState<{
    campaignId: string;
    contentId: string;
    mode: 'view' | 'reschedule' | 'reject' | 'metrics' | 'revise-content';
  } | null>(null);

  const [toast, setToast] = useState<{ text: string; variant: 'green' | 'pink' | 'yellow' } | null>(
    null
  );

  const showToast = (text: string, variant: 'green' | 'pink' | 'yellow' = 'green') => {
    setToast({ text, variant });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  };

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.campaigns, JSON.stringify(campaigns));
    } catch {
      // ignore quota issues
    }
  }, [campaigns]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.role, role);
    } catch {
      // ignore
    }
  }, [role]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.readNotifs, JSON.stringify(readNotifIds));
    } catch {
      // ignore
    }
  }, [readNotifIds]);

  const notifications = useMemo(
    () => buildNotificationsFromCampaigns(campaigns, readNotifIds),
    [campaigns, readNotifIds]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const pendingApprovalsCount = useMemo(
    () =>
      campaigns
        .filter((c) => c.currentStep < 11)
        .flatMap((c) => c.contents)
        .filter((item) => item.status === 'Menunggu Persetujuan').length,
    [campaigns]
  );

  const revisionCount = useMemo(
    () =>
      campaigns
        .filter((c) => c.currentStep < 11)
        .flatMap((c) => c.contents)
        .filter(
          (item) =>
            item.status === 'Perlu Revisi Jadwal' ||
            item.status === 'Perlu Revisi Konten'
        ).length,
    [campaigns]
  );

  const handleUpdateCampaign = (updated: Campaign) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
  };

  const handleCreateCampaign = (newCamp: Campaign) => {
    setCampaigns((prev) => [newCamp, ...prev]);
    setSelectedCampaignId(newCamp.id);
    setActiveStepView(2);
    setActivePage('kampanye');
    showToast(`Kampanye "${newCamp.name}" berhasil dibuat!`, 'green');
  };

  const handleAddContent = (campaignId: string, item: ContentItem) => {
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== campaignId) return c;
        const updated: Campaign = {
          ...c,
          contents: [item, ...c.contents],
        };
        updated.currentStep = deriveSuggestedStep(updated);
        return updated;
      })
    );
    showToast(`Konten "${item.title}" ditambahkan sebagai Draft.`, 'green');
  };

  const handleUpdateContent = (campaignId: string, updatedItem: ContentItem) => {
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== campaignId) return c;
        return {
          ...c,
          contents: c.contents.map((item) =>
            item.id === updatedItem.id ? updatedItem : item
          ),
        };
      })
    );
    showToast('Perubahan konten tersimpan.', 'green');
  };

  const handleTransitionStatus = (
    campaignId: string,
    contentId: string,
    nextStatus: ContentStatus,
    extra?: Partial<ContentItem>
  ) => {
    const camp = campaigns.find((c) => c.id === campaignId);
    const targetItem = camp?.contents.find((i) => i.id === contentId);
    if (!camp || !targetItem) return;

    const check = canTransition(targetItem.status, nextStatus, role);
    if (!check.allowed) {
      showToast(check.reason || 'Aksi tidak diizinkan.', 'pink');
      return;
    }

    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== campaignId) return c;
        const nextContents = c.contents.map((item) =>
          item.id === contentId ? { ...item, ...extra, status: nextStatus } : item
        );
        const updated: Campaign = { ...c, contents: nextContents };
        updated.currentStep = deriveSuggestedStep(updated);
        return updated;
      })
    );
    showToast(`Status "${targetItem.title}" berubah menjadi ${nextStatus}.`, 'green');
  };

  const handleRescheduleDate = (
    campaignId: string,
    contentId: string,
    newDate: string
  ) => {
    if (role !== 'staf') {
      showToast('Hanya Staf Humas yang dapat memindah jadwal konten.', 'pink');
      return;
    }
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== campaignId) return c;
        return {
          ...c,
          contents: c.contents.map((item) =>
            item.id === contentId ? { ...item, scheduledDate: newDate } : item
          ),
        };
      })
    );
    showToast('Jadwal konten berhasil dipindahkan.', 'green');
  };

  const handleSaveEvaluation = (
    campaignId: string,
    evaluation: CampaignEvaluation
  ) => {
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== campaignId) return c;
        const nextContents = c.contents.map((item) =>
          item.status === 'Target Tercapai'
            ? { ...item, status: 'Dievaluasi' as ContentStatus }
            : item
        );
        return {
          ...c,
          evaluation,
          currentStep: Math.max(c.currentStep, 10),
          contents: nextContents,
        };
      })
    );
    showToast('Evaluasi kampanye disimpan & laporan siap dicetak.', 'green');
  };

  const handleCompleteCampaign = (campaignId: string) => {
    if (role !== 'staf') {
      showToast('Hanya Staf Humas yang dapat menyelesaikan arsip kampanye.', 'pink');
      return;
    }
    const today = toISODate(new Date());
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== campaignId) return c;
        return {
          ...c,
          currentStep: 11,
          completedAt: today,
          contents: c.contents.map((item) => ({
            ...item,
            status: 'Selesai' as ContentStatus,
          })),
        };
      })
    );
    showToast('Kampanye ditandai SELESAI dan dipindahkan ke Arsip!', 'green');
  };

  const handleResetSeedData = () => {
    const fresh = createInitialCampaigns();
    setCampaigns(fresh);
    setReadNotifIds([]);
    setSelectedCampaignId(fresh[0]?.id || '');
    setActiveStepView(fresh[0]?.currentStep || 1);
    showToast('Data contoh berhasil dikembalikan.', 'yellow');
  };

  const handleOpenContentModal = (
    camp: Campaign,
    item: ContentItem,
    mode: 'view' | 'reschedule' | 'reject' | 'metrics' | 'revise-content' = 'view'
  ) => {
    setModalContentRef({
      campaignId: camp.id,
      contentId: item.id,
      mode,
    });
  };

  const activeModalCampaign = modalContentRef
    ? campaigns.find((c) => c.id === modalContentRef.campaignId) || null
    : null;
  const activeModalContent =
    activeModalCampaign && modalContentRef
      ? activeModalCampaign.contents.find((i) => i.id === modalContentRef.contentId) ||
        null
      : null;

  const handleSelectNotification = (notif: AppNotification) => {
    if (!readNotifIds.includes(notif.id)) {
      setReadNotifIds((prev) => [...prev, notif.id]);
    }
    const camp = campaigns.find((c) => c.id === notif.campaignId);
    const content = camp?.contents.find((i) => i.id === notif.contentId);
    setActivePage(notif.targetPage);
    if (camp && content) {
      handleOpenContentModal(camp, content, 'view');
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-transparent text-[#2d2d2d]">
      {/* Sidebar for Tablet & Desktop */}
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        role={role}
        onToggleRole={setRole}
        onNewCampaign={() => setNewCampaignOpen(true)}
        pendingApprovalsCount={pendingApprovalsCount}
        revisionCount={revisionCount}
      />

      {/* Right Column: Header + Main Content + Footer */}
      <div className="flex-1 min-w-0 flex flex-col min-h-[100dvh]">
        <TopHeader
          role={role}
          onToggleRole={setRole}
          unreadCount={unreadCount}
          onOpenNotifications={() => setNotifOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          pageTitle={PAGE_TITLES[activePage]}
        />

        {/* Toast Feedback */}
        {toast && (
          <div className="no-print fixed top-16 right-4 z-50 max-w-sm">
            <div
              className="px-4 py-2.5 border-2 border-[#2d2d2d] text-base font-bold"
              style={{
                borderRadius: WOBBLY.wobblySm,
                background:
                  toast.variant === 'pink'
                    ? GRADIENTS.pink
                    : toast.variant === 'yellow'
                      ? GRADIENTS.yellow
                      : GRADIENTS.green,
                boxShadow: '4px 4px 0px 0px #2d2d2d',
              }}
            >
              {toast.text}
            </div>
          </div>
        )}

        {/* Main Workspace Canvas */}
        <main
          className={`flex-1 w-full ${
            isMobile
              ? 'px-4 py-6 pb-28'
              : 'px-6 py-8 lg:px-8 lg:py-10 max-w-6xl xl:max-w-7xl mx-auto'
          }`}
        >
          {/* Desktop "lembar kertas" frame; omitted on mobile to preserve full-width space */}
          <div
            className={
              isDesktop
                ? 'relative p-6 xl:p-8 bg-[#FFFEF3]/85 border-[3px] border-[#2d2d2d]'
                : ''
            }
            style={
              isDesktop
                ? {
                    borderRadius: WOBBLY.wobblyMd,
                    boxShadow: '8px 8px 0px 0px #2d2d2d',
                  }
                : undefined
            }
          >
            {/* Desktop-only playful sketch decorations outside content boundaries */}
            {isDesktop && (
              <>
                <span
                  aria-hidden="true"
                  className="no-print sketch-bounce pointer-events-none hidden xl:block absolute -top-4 -right-4 w-8 h-8 border-2 border-[#2d2d2d]"
                  style={{
                    borderRadius: WOBBLY.wobblyCircle,
                    background: GRADIENTS.yellow,
                    boxShadow: '2px 2px 0px 0px #2d2d2d',
                  }}
                />
                <span
                  aria-hidden="true"
                  className="no-print pointer-events-none hidden xl:block absolute -bottom-3 -left-3 w-6 h-6 border-2 border-[#2d2d2d]"
                  style={{
                    borderRadius: WOBBLY.wobblyCircle,
                    background: GRADIENTS.blue,
                  }}
                />
              </>
            )}

            {activePage === 'beranda' && (
              <DashboardPage
                campaigns={campaigns}
                role={role}
                notifications={notifications}
                onNavigate={setActivePage}
                onSelectCampaign={(id, step) => {
                  setSelectedCampaignId(id);
                  if (step) setActiveStepView(step);
                  setActivePage('kampanye');
                }}
                onOpenContent={(camp, item) => handleOpenContentModal(camp, item, 'view')}
                onNewCampaign={() => setNewCampaignOpen(true)}
              />
            )}

            {activePage === 'kampanye' && (
              <CampaignsPage
                campaigns={campaigns}
                selectedCampaignId={selectedCampaignId}
                onSelectCampaignId={setSelectedCampaignId}
                activeStepView={activeStepView}
                onChangeStepView={setActiveStepView}
                role={role}
                searchQuery={searchQuery}
                onUpdateCampaign={handleUpdateCampaign}
                onAddContent={handleAddContent}
                onTransitionStatus={handleTransitionStatus}
                onOpenContent={(camp, item) => handleOpenContentModal(camp, item, 'view')}
                onNewCampaign={() => setNewCampaignOpen(true)}
                onNavigate={setActivePage}
              />
            )}

            {activePage === 'kalender' && (
              <CalendarPage
                campaigns={campaigns}
                role={role}
                searchQuery={searchQuery}
                onOpenContent={(camp, item, mode) =>
                  handleOpenContentModal(camp, item, mode || 'view')
                }
                onRescheduleDate={handleRescheduleDate}
                onQuickAddContent={() => {
                  setActiveStepView(4);
                  setActivePage('kampanye');
                }}
              />
            )}

            {activePage === 'persetujuan' && (
              <ApprovalQueuePage
                campaigns={campaigns}
                role={role}
                onToggleRole={setRole}
                onApprove={(campId, contentId) =>
                  handleTransitionStatus(campId, contentId, 'Disetujui')
                }
                onOpenRejectModal={(camp, item) =>
                  handleOpenContentModal(camp, item, 'reject')
                }
                onOpenContent={(camp, item) => handleOpenContentModal(camp, item, 'view')}
              />
            )}

            {activePage === 'performa' && (
              <PerformancePage
                campaigns={campaigns}
                role={role}
                onTransitionStatus={handleTransitionStatus}
                onOpenContent={(camp, item, mode) =>
                  handleOpenContentModal(camp, item, mode || 'view')
                }
              />
            )}

            {activePage === 'evaluasi' && (
              <EvaluationReportPage
                campaigns={campaigns}
                selectedCampaignId={selectedCampaignId}
                onSelectCampaignId={setSelectedCampaignId}
                role={role}
                onSaveEvaluation={handleSaveEvaluation}
                onCompleteCampaign={handleCompleteCampaign}
                onNavigate={setActivePage}
              />
            )}

            {activePage === 'arsip' && (
              <ArchivePage
                campaigns={campaigns}
                onOpenReport={(campId) => {
                  setSelectedCampaignId(campId);
                  setActivePage('evaluasi');
                }}
              />
            )}

            {activePage === 'pengaturan' && (
              <SettingsPage
                role={role}
                onToggleRole={setRole}
                campaigns={campaigns}
                onResetSeedData={handleResetSeedData}
              />
            )}
          </div>
        </main>

        {/* Quiet Sketch Footer (Desktop & Tablet) */}
        <footer className="no-print hidden md:flex items-center justify-between px-8 py-4 text-sm text-[#2d2d2d]/75 border-t-2 border-dashed border-[#2d2d2d]/35">
          <span>PenaHumas · Buku Catatan Penjadwalan Konten Kehumasan</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActivePage('kampanye')}
              className="sketch-footer-link cursor-pointer"
            >
              Alur 11 Langkah
            </button>
            <button
              type="button"
              onClick={() => setActivePage('pengaturan')}
              className="sketch-footer-link cursor-pointer"
            >
              Reset Data Contoh
            </button>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <BottomTabBar
        activePage={activePage}
        onNavigate={setActivePage}
        role={role}
        onToggleRole={setRole}
        pendingApprovalsCount={pendingApprovalsCount}
      />

      {/* Modals */}
      <NotificationCenter
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        onMarkAllRead={() =>
          setReadNotifIds(notifications.map((n) => n.id))
        }
        onSelectNotification={handleSelectNotification}
      />

      <NewCampaignModal
        open={newCampaignOpen}
        onClose={() => setNewCampaignOpen(false)}
        onCreate={handleCreateCampaign}
      />

      <ContentDetailModal
        open={Boolean(activeModalCampaign && activeModalContent)}
        onClose={() => setModalContentRef(null)}
        campaign={activeModalCampaign}
        content={activeModalContent}
        role={role}
        initialMode={modalContentRef?.mode || 'view'}
        onUpdateContent={handleUpdateContent}
        onTransitionStatus={handleTransitionStatus}
        onGoToEvaluation={(campId) => {
          setSelectedCampaignId(campId);
          setActivePage('evaluasi');
        }}
      />
    </div>
  );
}
