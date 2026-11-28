import React from 'react';
import type { Role, User } from '../types';
import { Trophy, Wallet } from 'lucide-react';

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
}

export const Navbar: React.FC<NavbarProps> = ({
  walletBalance,
  onOpenWallet,
  onTabChange,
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

        {/* Wallet Balance Pill */}
        <div className="flex items-center gap-2">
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
