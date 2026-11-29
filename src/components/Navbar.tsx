import React from 'react';
import type { Role, User } from '../types';
import { Trophy, Wallet, Bell } from 'lucide-react';

interface NavbarProps {
  currentRole: Role;
  currentUser?: User | null;
  onRoleChange: (role: Role) => void;
  walletBalance: number;
  onOpenWallet: () => void;
  onBecomeSeller: () => void;
  onLogout: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  unreadNotificationsCount?: number;
  onOpenNotifications?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  walletBalance,
  onOpenWallet,
  onTabChange,
  unreadNotificationsCount = 0,
  onOpenNotifications,
}) => {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-xl border-b border-slate-800/80 w-full px-4 sm:px-6 py-3.5 rounded-none shadow-md">
      <div className="w-full flex items-center justify-between">
        
        {/* Game Title & Brand Logo */}
        <div 
          onClick={() => onTabChange('home')}
          className="flex items-center gap-2.5 cursor-pointer group select-none"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 flex items-center justify-center shadow-md shadow-cyan-500/20 group-hover:scale-105 transition-transform flex-shrink-0">
            <Trophy className="w-5 h-5 text-white stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-black text-lg sm:text-xl tracking-tight text-white flex items-center gap-1.5">
              ALL IN <span className="text-cyan-400">GAMES</span>
            </h1>
          </div>
        </div>

        {/* Action Controls: Notifications Bell & Wallet Balance Pill */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Notifications Bell */}
          <button
            onClick={onOpenNotifications}
            className="p-2 sm:px-3 sm:py-2 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 rounded-xl text-slate-200 transition-all active:scale-95 flex items-center gap-1.5 relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4 text-slate-300 hover:text-white" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center font-mono shadow-md animate-pulse">
                {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* Wallet Balance Pill */}
          <button
            onClick={onOpenWallet}
            className="flex items-center gap-2 px-3.5 sm:px-4 py-2 bg-slate-900/90 hover:bg-slate-800 border border-cyan-500/40 rounded-xl text-xs sm:text-sm font-bold text-slate-100 transition-all shadow-md shadow-cyan-500/10 active:scale-95"
            title="Open Wallet"
          >
            <Wallet className="w-4 h-4 text-cyan-400" />
            <span className="font-mono text-cyan-300 font-bold">{walletBalance.toLocaleString()} ETB</span>
          </button>
        </div>

      </div>
    </header>
  );
};
