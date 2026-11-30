import React from 'react';
import { Bell, PenTool, Search, UserCheck } from 'lucide-react';
import { GRADIENTS, WOBBLY } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { UserRole } from '../../types/penahumas';

interface TopHeaderProps {
  role: UserRole;
  onToggleRole: (role: UserRole) => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  pageTitle: string;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  role,
  onToggleRole,
  unreadCount,
  onOpenNotifications,
  searchQuery,
  onSearchChange,
  pageTitle,
}) => {
  const { isMobile } = useBreakpoint();

  if (isMobile) {
    return (
      <header className="no-print sticky top-0 z-30 bg-[#FFFEF3]/95 backdrop-blur-sm border-b-2 border-dashed border-[#2d2d2d] px-4 py-2 flex items-center justify-between gap-2">
        {/* Compact Logo */}
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-9 h-9 flex items-center justify-center border-2 border-[#2d2d2d] shrink-0 -rotate-2"
            style={{
              borderRadius: WOBBLY.wobblyCircle,
              background: GRADIENTS.pink,
              boxShadow: '2px 2px 0px 0px #2d2d2d',
            }}
          >
            <PenTool className="w-4 h-4 text-[#2d2d2d]" strokeWidth={2.8} />
          </span>
          <div className="min-w-0">
            <div className="font-heading text-lg leading-none truncate">PenaHumas</div>
            <div className="text-xs text-[#2d2d2d]/75 truncate">{pageTitle}</div>
          </div>
        </div>

        {/* Role toggle + Bell */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleRole(role === 'staf' ? 'atasan' : 'staf')}
            className="min-h-[44px] px-2.5 py-1 text-xs font-bold border-2 border-[#2d2d2d] cursor-pointer sketch-pressable whitespace-nowrap"
            style={{
              borderRadius: WOBBLY.wobblySm,
              background: role === 'staf' ? GRADIENTS.blue : GRADIENTS.yellow,
              boxShadow: '2px 2px 0px 0px #2d2d2d',
            }}
            aria-label="Ganti peran pengguna"
          >
            {role === 'staf' ? 'Staf Humas' : 'Atasan'}
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center bg-white border-2 border-[#2d2d2d] cursor-pointer sketch-pressable"
            style={{
              borderRadius: WOBBLY.wobblyCircle,
              boxShadow: '2px 2px 0px 0px #2d2d2d',
            }}
          >
            <Bell className="w-5 h-5" strokeWidth={2.6} />
            {unreadCount > 0 && (
              <span
                className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 flex items-center justify-center text-xs font-bold border-2 border-[#2d2d2d] bg-[#EF3D8B] text-[#2d2d2d] tabular-nums"
                style={{ borderRadius: WOBBLY.wobblyCircle }}
              >
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </header>
    );
  }

  // Tablet & Desktop header
  return (
    <header className="no-print sticky top-0 z-20 bg-[#FFFEF3]/95 backdrop-blur-sm border-b-2 border-dashed border-[#2d2d2d] px-6 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <h2 className="text-xl lg:text-2xl truncate shrink-0">{pageTitle}</h2>
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2d2d2d]/60 pointer-events-none"
            strokeWidth={2.6}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari kampanye atau judul konten..."
            aria-label="Cari kampanye atau judul konten"
            className="w-full min-h-[44px] pl-10 pr-4 py-1.5 text-base bg-white border-2 border-[#2d2d2d] placeholder:text-[#2d2d2d]/45 focus:outline-none focus:border-[#61D0F0] focus:ring-4 focus:ring-[#61D0F0]/30"
            style={{ borderRadius: WOBBLY.wobblySm }}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
          className="relative min-w-[48px] min-h-[48px] px-3 flex items-center gap-2 bg-white border-2 border-[#2d2d2d] cursor-pointer sketch-pressable"
          style={{
            borderRadius: WOBBLY.wobblyCircle,
            boxShadow: '2px 2px 0px 0px #2d2d2d',
          }}
        >
          <Bell className="w-5 h-5" strokeWidth={2.6} />
          {unreadCount > 0 && (
            <span
              className="px-1.5 py-0.5 text-xs font-bold border-2 border-[#2d2d2d] bg-[#FFE26F] tabular-nums"
              style={{ borderRadius: WOBBLY.wobblyCircle }}
            >
              {unreadCount}
            </span>
          )}
        </button>

        <div
          className="min-h-[48px] px-3.5 py-1.5 flex items-center gap-2 border-2 border-[#2d2d2d]"
          style={{
            borderRadius: WOBBLY.wobblySm,
            background: role === 'staf' ? GRADIENTS.blue : GRADIENTS.yellow,
            boxShadow: '2px 2px 0px 0px #2d2d2d',
          }}
        >
          <UserCheck className="w-5 h-5 shrink-0" strokeWidth={2.6} />
          <div className="text-left leading-tight">
            <div className="text-xs text-[#2d2d2d]/75">Peran Aktif</div>
            <div className="text-sm font-bold whitespace-nowrap">
              {role === 'staf' ? 'Staf Humas' : 'Atasan (Kepala Bidang)'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
