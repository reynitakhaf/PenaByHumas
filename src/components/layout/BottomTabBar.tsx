import React, { useState } from 'react';
import {
  Archive,
  BarChart3,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  FolderKanban,
  Home,
  MoreHorizontal,
  Settings,
  UserCog,
} from 'lucide-react';
import { GRADIENTS, WOBBLY } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { NavPage, UserRole } from '../../types/penahumas';
import { BottomSheet } from '../ui/BottomSheet';

interface BottomTabBarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  role: UserRole;
  onToggleRole: (role: UserRole) => void;
  pendingApprovalsCount: number;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activePage,
  onNavigate,
  role,
  onToggleRole,
  pendingApprovalsCount,
}) => {
  const { isMobile } = useBreakpoint();
  const [moreOpen, setMoreOpen] = useState(false);

  if (!isMobile) return null;

  const fourthTab: {
    id: NavPage;
    label: string;
    icon: React.FC<{ className?: string; strokeWidth?: number }>;
    badge?: number;
  } =
    role === 'atasan'
      ? {
          id: 'persetujuan',
          label: 'Setujui',
          icon: CheckSquare,
          badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
        }
      : { id: 'performa', label: 'Performa', icon: BarChart3 };

  const tabs = [
    { id: 'beranda' as NavPage, label: 'Beranda', icon: Home },
    { id: 'kampanye' as NavPage, label: 'Kampanye', icon: FolderKanban },
    { id: 'kalender' as NavPage, label: 'Kalender', icon: CalendarDays },
    fourthTab,
  ];

  const isMoreActive = ['evaluasi', 'arsip', 'pengaturan', role === 'atasan' ? 'performa' : 'persetujuan'].includes(
    activePage
  );

  return (
    <>
      <nav
        aria-label="Navigasi Bawah"
        className="no-print fixed bottom-0 left-0 right-0 z-40 bg-[#FFFEF3] border-t-[3px] border-dashed border-[#2d2d2d]"
        style={{
          paddingBottom: 'env(safe-area-inset-bottom)',
          boxShadow: '0px -3px 0px 0px rgba(45,45,45,0.12)',
        }}
      >
        <div className="grid grid-cols-5 items-center px-1 py-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activePage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className="relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 px-1 cursor-pointer"
              >
                <span
                  className="w-10 h-8 flex items-center justify-center border-2 border-[#2d2d2d]"
                  style={{
                    borderRadius: WOBBLY.wobblyCircle,
                    background: active ? GRADIENTS.pink : '#FFFFFF',
                    boxShadow: active ? '2px 2px 0px 0px #2d2d2d' : 'none',
                  }}
                >
                  <Icon className="w-4 h-4" strokeWidth={2.7} />
                </span>
                <span
                  className={`text-[11px] leading-none mt-0.5 ${
                    active ? 'font-bold wavy-underline' : 'font-normal'
                  }`}
                >
                  {tab.label}
                </span>
                {'badge' in tab && tab.badge !== undefined && (
                  <span
                    className="absolute top-0 right-2 px-1 text-[10px] font-bold border border-[#2d2d2d] bg-[#FFE26F] tabular-nums"
                    style={{ borderRadius: WOBBLY.wobblyCircle }}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Lainnya Tab */}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 px-1 cursor-pointer"
          >
            <span
              className="w-10 h-8 flex items-center justify-center border-2 border-[#2d2d2d]"
              style={{
                borderRadius: WOBBLY.wobblyCircle,
                background: isMoreActive ? GRADIENTS.pink : '#FFFFFF',
                boxShadow: isMoreActive ? '2px 2px 0px 0px #2d2d2d' : 'none',
              }}
            >
              <MoreHorizontal className="w-4 h-4" strokeWidth={2.7} />
            </span>
            <span className={`text-[11px] leading-none mt-0.5 ${isMoreActive ? 'font-bold wavy-underline' : ''}`}>
              Lainnya
            </span>
          </button>
        </div>
      </nav>

      {/* Bottom Sheet for More Menu */}
      <BottomSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="Menu Lainnya"
        subtitle="Akses evaluasi, arsip, pengaturan, dan ganti peran"
        variant="yellow"
      >
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              onNavigate(role === 'atasan' ? 'performa' : 'persetujuan');
              setMoreOpen(false);
            }}
            className="w-full min-h-[52px] px-4 py-3 flex items-center gap-3 bg-white border-2 border-[#2d2d2d] text-left cursor-pointer"
            style={{ borderRadius: WOBBLY.wobblySm, boxShadow: '3px 3px 0px 0px #2d2d2d' }}
          >
            {role === 'atasan' ? (
              <BarChart3 className="w-5 h-5 shrink-0" strokeWidth={2.6} />
            ) : (
              <CheckSquare className="w-5 h-5 shrink-0" strokeWidth={2.6} />
            )}
            <span className="text-lg">
              {role === 'atasan' ? 'Pantau Performa' : 'Antrean Persetujuan'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigate('evaluasi');
              setMoreOpen(false);
            }}
            className="w-full min-h-[52px] px-4 py-3 flex items-center gap-3 bg-white border-2 border-[#2d2d2d] text-left cursor-pointer"
            style={{ borderRadius: WOBBLY.wobblySm, boxShadow: '3px 3px 0px 0px #2d2d2d' }}
          >
            <ClipboardCheck className="w-5 h-5 shrink-0" strokeWidth={2.6} />
            <span className="text-lg">Evaluasi & Laporan</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigate('arsip');
              setMoreOpen(false);
            }}
            className="w-full min-h-[52px] px-4 py-3 flex items-center gap-3 bg-white border-2 border-[#2d2d2d] text-left cursor-pointer"
            style={{ borderRadius: WOBBLY.wobblySm, boxShadow: '3px 3px 0px 0px #2d2d2d' }}
          >
            <Archive className="w-5 h-5 shrink-0" strokeWidth={2.6} />
            <span className="text-lg">Arsip Kampanye Selesai</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigate('pengaturan');
              setMoreOpen(false);
            }}
            className="w-full min-h-[52px] px-4 py-3 flex items-center gap-3 bg-white border-2 border-[#2d2d2d] text-left cursor-pointer"
            style={{ borderRadius: WOBBLY.wobblySm, boxShadow: '3px 3px 0px 0px #2d2d2d' }}
          >
            <Settings className="w-5 h-5 shrink-0" strokeWidth={2.6} />
            <span className="text-lg">Pengaturan & Reset Data</span>
          </button>

          <div className="pt-2 border-t-2 border-dashed border-[#2d2d2d]">
            <div className="text-sm font-bold mb-2 flex items-center gap-2">
              <UserCog className="w-4 h-4" strokeWidth={2.6} />
              <span>Ganti Peran Pengguna</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onToggleRole('staf');
                  setMoreOpen(false);
                }}
                className="min-h-[48px] px-3 py-2 border-2 border-[#2d2d2d] font-bold cursor-pointer"
                style={{
                  borderRadius: WOBBLY.wobblySm,
                  background: role === 'staf' ? GRADIENTS.blue : '#FFFFFF',
                }}
              >
                Staf Humas
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleRole('atasan');
                  setMoreOpen(false);
                }}
                className="min-h-[48px] px-3 py-2 border-2 border-[#2d2d2d] font-bold cursor-pointer"
                style={{
                  borderRadius: WOBBLY.wobblySm,
                  background: role === 'atasan' ? GRADIENTS.yellow : '#FFFFFF',
                }}
              >
                Atasan
              </button>
            </div>
          </div>
        </div>
      </BottomSheet>
    </>
  );
};
