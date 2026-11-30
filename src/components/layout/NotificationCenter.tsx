import React from 'react';
import { AlertTriangle, Bell, CheckCheck, Clock, Send } from 'lucide-react';
import { GRADIENTS, WOBBLY } from '../../config/tokens';
import { AppNotification } from '../../types/penahumas';
import { BottomSheet } from '../ui/BottomSheet';
import { EmptyState } from '../ui/EmptyState';
import { SketchButton } from '../ui/SketchButton';

interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onSelectNotification: (notif: AppNotification) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  open,
  onClose,
  notifications,
  onMarkAllRead,
  onSelectNotification,
}) => {
  const getIcon = (type: AppNotification['type']) => {
    if (type === 'revision' || type === 'kpi_missed') {
      return <AlertTriangle className="w-5 h-5 text-[#2d2d2d]" strokeWidth={2.6} />;
    }
    if (type === 'ready_to_publish') {
      return <Send className="w-5 h-5 text-[#2d2d2d]" strokeWidth={2.6} />;
    }
    if (type === 'approval_needed') {
      return <Clock className="w-5 h-5 text-[#2d2d2d]" strokeWidth={2.6} />;
    }
    return <Bell className="w-5 h-5 text-[#2d2d2d]" strokeWidth={2.6} />;
  };

  const getBg = (type: AppNotification['type']) => {
    if (type === 'revision' || type === 'kpi_missed') return GRADIENTS.pink;
    if (type === 'ready_to_publish') return GRADIENTS.blue;
    if (type === 'approval_needed') return GRADIENTS.yellow;
    return GRADIENTS.green;
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Pemberitahuan Kehumasan"
      subtitle={`${notifications.filter((n) => !n.read).length} belum dibaca`}
      variant="blue"
      footer={
        notifications.length > 0 ? (
          <SketchButton
            variant="secondary"
            size="sm"
            fullWidth
            icon={<CheckCheck className="w-4 h-4" strokeWidth={2.8} />}
            onClick={onMarkAllRead}
          >
            Tandai Semua Sudah Dibaca
          </SketchButton>
        ) : undefined
      }
    >
      {notifications.length === 0 ? (
        <EmptyState
          emoji="🔔"
          title="Belum ada catatan baru"
          description="Semua agenda, jadwal persetujuan, dan performa konten masih aman terkendali."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                onSelectNotification(n);
                onClose();
              }}
              className={`w-full p-3.5 border-2 border-[#2d2d2d] text-left flex items-start gap-3 cursor-pointer sketch-pressable ${
                n.read ? 'opacity-70 bg-white' : ''
              }`}
              style={{
                borderRadius: WOBBLY.wobblySm,
                background: n.read ? '#FFFFFF' : getBg(n.type),
                boxShadow: '3px 3px 0px 0px #2d2d2d',
              }}
            >
              <span
                className="w-10 h-10 flex items-center justify-center bg-white border-2 border-[#2d2d2d] shrink-0"
                style={{ borderRadius: WOBBLY.wobblyCircle }}
              >
                {getIcon(n.type)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-heading text-base leading-snug">{n.title}</div>
                <p className="text-sm text-[#2d2d2d]/85 mt-0.5">{n.message}</p>
              </div>
              {!n.read && (
                <span className="text-xs font-bold px-2 py-0.5 bg-white border border-[#2d2d2d] shrink-0" style={{ borderRadius: WOBBLY.wobblySm }}>
                  Baru
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </BottomSheet>
  );
};
