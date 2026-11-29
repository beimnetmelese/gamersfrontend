import React, { useEffect } from 'react';
import type { Notification } from '../types';
import { Bell, X, Trophy, Wallet, ShieldAlert, AlertCircle, Info } from 'lucide-react';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onMarkAllRead: () => void;
  onMarkRead: (id: number) => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
  onMarkRead,
}) => {
  // Automatically mark all notifications as read when the user opens the modal
  useEffect(() => {
    if (isOpen) {
      const hasUnread = notifications.some(n => !n.isRead);
      if (hasUnread) {
        onMarkAllRead();
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getEventIcon = (type?: string) => {
    switch ((type || '').toUpperCase()) {
      case 'WINNER':
      case 'PRIZE':
        return <Trophy className="w-4 h-4 text-amber-400" />;
      case 'DEPOSIT':
      case 'WALLET':
      case 'WITHDRAWAL':
        return <Wallet className="w-4 h-4 text-emerald-400" />;
      case 'SYSTEM':
      case 'ADMIN':
        return <ShieldAlert className="w-4 h-4 text-purple-400" />;
      case 'ALERT':
      case 'WARNING':
        return <AlertCircle className="w-4 h-4 text-rose-400" />;
      default:
        return <Info className="w-4 h-4 text-cyan-400" />;
    }
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return 'Just now';
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);
      if (diffSec < 60) return 'Just now';
      if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
      if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
      return date.toLocaleDateString();
    } catch {
      return 'Recently';
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-scaleUp">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-white flex items-center gap-2">
                Notifications
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                Real-Time Game, Wallet & System Alerts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="p-4 overflow-y-auto space-y-2.5 flex-1 divide-y divide-transparent">
          {notifications.length === 0 ? (
            <div className="py-12 px-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
                <Bell className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-sm text-slate-200">All caught up!</h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                No notifications recorded. You'll receive instant alerts here when you join competitions, win prizes, or complete deposits.
              </p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => onMarkRead(n.id)}
                className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 text-left ${
                  n.isRead
                    ? 'bg-slate-950/40 border-slate-800/60 text-slate-300'
                    : 'bg-cyan-950/20 border-cyan-500/30 text-white shadow-sm'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                  {getEventIcon(n.eventType)}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h5 className="font-bold text-xs text-slate-100 truncate">
                      {n.title}
                    </h5>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">
                      {formatTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed break-words">
                    {n.message}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/50">
          <span className="text-[11px] font-mono text-slate-500">
            {notifications.length} total alert{notifications.length === 1 ? '' : 's'}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-all"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
