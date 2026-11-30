import React, { useState } from 'react';
import {
  Archive,
  BarChart3,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FolderKanban,
  Home,
  PenTool,
  Plus,
  Settings,
} from 'lucide-react';
import { GRADIENTS, SHADOWS, WOBBLY } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { NavPage, UserRole } from '../../types/penahumas';
import { SketchButton } from '../ui/SketchButton';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  role: UserRole;
  onToggleRole: (role: UserRole) => void;
  onNewCampaign: () => void;
  pendingApprovalsCount: number;
  revisionCount: number;
}

interface MenuDef {
  id: NavPage;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  role,
  onToggleRole,
  onNewCampaign,
  pendingApprovalsCount,
  revisionCount,
}) => {
  const { isMobile, isTablet } = useBreakpoint();
  const [tabletExpanded, setTabletExpanded] = useState(false);

  if (isMobile) return null;

  const isCompactRail = isTablet && !tabletExpanded;

  const menuItems: MenuDef[] = [
    { id: 'beranda', label: 'Beranda', shortLabel: 'Beranda', icon: Home },
    { id: 'kampanye', label: 'Kampanye', shortLabel: 'Kampanye', icon: FolderKanban },
    {
      id: 'kalender',
      label: 'Kalender Konten',
      shortLabel: 'Kalender',
      icon: CalendarDays,
      badge: revisionCount > 0 ? revisionCount : undefined,
    },
    {
      id: 'persetujuan',
      label: 'Antrean Persetujuan',
      shortLabel: 'Setujui',
      icon: CheckSquare,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
    },
    { id: 'performa', label: 'Pantau Performa', shortLabel: 'Performa', icon: BarChart3 },
    {
      id: 'evaluasi',
      label: 'Evaluasi & Laporan',
      shortLabel: 'Laporan',
      icon: ClipboardCheck,
    },
    { id: 'arsip', label: 'Arsip Selesai', shortLabel: 'Arsip', icon: Archive },
    { id: 'pengaturan', label: 'Pengaturan', shortLabel: 'Atur', icon: Settings },
  ];

  return (
    <aside
      aria-label="Navigasi Utama"
      className={`no-print shrink-0 sticky top-0 h-[100dvh] flex flex-col justify-between bg-[#FFFEF3] border-r-[3px] border-dashed border-[#2d2d2d] transition-all duration-150 z-30 ${
        isCompactRail ? 'w-[84px] px-2 py-4' : 'w-[260px] px-4 py-5'
      }`}
    >
      <div className="flex flex-col gap-4 overflow-y-auto sketch-scroll pr-0.5">
        {/* Logo & Tablet expand toggle */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span
              className="w-11 h-11 flex items-center justify-center border-[2.5px] border-[#2d2d2d] shrink-0 -rotate-2"
              style={{
                borderRadius: WOBBLY.wobblyCircle,
                background: GRADIENTS.pink,
                boxShadow: '2px 2px 0px 0px #2d2d2d',
              }}
            >
              <PenTool className="w-5 h-5 text-[#2d2d2d]" strokeWidth={2.8} />
            </span>
            {!isCompactRail && (
              <div>
                <div className="font-heading text-2xl leading-none tracking-tight">
                  PenaHumas
                </div>
                <div className="text-xs text-[#2d2d2d]/70">Catatan Humas</div>
              </div>
            )}
          </button>

          {isTablet && (
            <button
              type="button"
              onClick={() => setTabletExpanded((v) => !v)}
              aria-label={tabletExpanded ? 'Ciutkan menu' : 'Lebarkan menu'}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center border-2 border-[#2d2d2d] bg-white cursor-pointer"
              style={{ borderRadius: WOBBLY.wobblyCircle }}
            >
              {tabletExpanded ? (
                <ChevronLeft className="w-4 h-4" strokeWidth={2.8} />
              ) : (
                <ChevronRight className="w-4 h-4" strokeWidth={2.8} />
              )}
            </button>
          )}
        </div>

        {/* Kampanye Baru CTA (Staf Humas) */}
        {!isCompactRail ? (
          <SketchButton
            variant="primary"
            size="sm"
            fullWidth
            disabled={role !== 'staf'}
            title={
              role !== 'staf'
                ? 'Ganti peran ke Staf Humas untuk membuat kampanye baru'
                : 'Buat kampanye baru'
            }
            icon={<Plus className="w-5 h-5" strokeWidth={3} />}
            onClick={onNewCampaign}
          >
            Kampanye Baru
          </SketchButton>
        ) : (
          <button
            type="button"
            disabled={role !== 'staf'}
            onClick={onNewCampaign}
            title="Kampanye Baru"
            aria-label="Kampanye Baru"
            className="min-h-[48px] w-full flex items-center justify-center border-[2.5px] border-[#2d2d2d] cursor-pointer disabled:opacity-50"
            style={{
              borderRadius: WOBBLY.wobbly,
              background: GRADIENTS.pink,
              boxShadow: SHADOWS.mobile,
            }}
          >
            <Plus className="w-5 h-5" strokeWidth={3} />
          </button>
        )}

        {/* Nav Links */}
        <nav className="flex flex-col gap-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                title={item.label}
                className={`w-full min-h-[48px] px-3 py-2 flex ${
                  isCompactRail ? 'flex-col justify-center gap-0.5' : 'items-center justify-between gap-2.5'
                } text-left border-2 transition-transform cursor-pointer sketch-pressable ${
                  active ? 'border-[#2d2d2d] font-bold' : 'border-transparent hover:border-[#2d2d2d]/40'
                }`}
                style={{
                  borderRadius: WOBBLY.wobblySm,
                  background: active ? GRADIENTS.pink : 'transparent',
                  boxShadow: active ? '3px 3px 0px 0px #2d2d2d' : 'none',
                }}
              >
                <span
                  className={`flex ${
                    isCompactRail ? 'flex-col items-center gap-0.5' : 'items-center gap-2.5 min-w-0'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" strokeWidth={2.6} />
                  <span
                    className={`${
                      isCompactRail ? 'text-[11px] leading-tight' : 'text-base truncate'
                    } ${active ? 'wavy-underline' : ''}`}
                  >
                    {isCompactRail ? item.shortLabel : item.label}
                  </span>
                </span>
                {!isCompactRail && item.badge !== undefined && (
                  <span
                    className="px-2 py-0.5 text-xs font-bold border-2 border-[#2d2d2d] bg-[#FFE26F] tabular-nums shrink-0"
                    style={{ borderRadius: WOBBLY.wobblyCircle }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Role Switcher */}
      <div
        className="pt-3 mt-3 border-t-2 border-dashed border-[#2d2d2d]"
      >
        {!isCompactRail ? (
          <div
            className="p-2.5 bg-white border-2 border-[#2d2d2d]"
            style={{ borderRadius: WOBBLY.wobblySm, boxShadow: '2px 2px 0px 0px #2d2d2d' }}
          >
            <div className="text-xs text-[#2d2d2d]/75 mb-1.5 font-bold">Masuk sebagai:</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onToggleRole('staf')}
                className={`min-h-[40px] px-2 py-1 text-sm border-2 border-[#2d2d2d] cursor-pointer ${
                  role === 'staf' ? 'font-bold' : 'opacity-75'
                }`}
                style={{
                  borderRadius: WOBBLY.wobblySm,
                  background: role === 'staf' ? GRADIENTS.blue : '#FFFFFF',
                }}
              >
                Staf Humas
              </button>
              <button
                type="button"
                onClick={() => onToggleRole('atasan')}
                className={`min-h-[40px] px-2 py-1 text-sm border-2 border-[#2d2d2d] cursor-pointer ${
                  role === 'atasan' ? 'font-bold' : 'opacity-75'
                }`}
                style={{
                  borderRadius: WOBBLY.wobblySm,
                  background: role === 'atasan' ? GRADIENTS.yellow : '#FFFFFF',
                }}
              >
                Atasan
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onToggleRole(role === 'staf' ? 'atasan' : 'staf')}
            title={`Peran aktif: ${role === 'staf' ? 'Staf Humas' : 'Atasan'} (klik untuk ganti)`}
            className="w-full min-h-[48px] px-1 py-1 text-xs font-bold border-2 border-[#2d2d2d] cursor-pointer"
            style={{
              borderRadius: WOBBLY.wobblySm,
              background: role === 'staf' ? GRADIENTS.blue : GRADIENTS.yellow,
            }}
          >
            {role === 'staf' ? 'Staf' : 'Atasan'}
          </button>
        )}
      </div>
    </aside>
  );
};
