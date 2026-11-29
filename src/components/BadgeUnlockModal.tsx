import React, { useState } from 'react';
import { 
  Trophy, Medal, Award, Sparkles, Flame, Target, Zap, 
  Star, Crown, Gift, ArrowRight, X 
} from 'lucide-react';
import type { UserBadge } from '../types';

const badgeIconMap: Record<string, React.ElementType> = {
  Trophy,
  Medal,
  Award,
  Sparkles,
  Flame,
  Target,
  Zap,
  Star,
  Crown,
};

interface BadgeUnlockModalProps {
  badge: UserBadge;
  onClose: () => void;
  onViewBadges: () => void;
}

export const BadgeUnlockModal: React.FC<BadgeUnlockModalProps> = ({
  badge,
  onClose,
  onViewBadges,
}) => {
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);

  const Icon = badgeIconMap[badge.icon] || Trophy;

  const handleOpenChest = () => {
    if (opening || opened) return;
    setOpening(true);
    setTimeout(() => {
      setOpening(false);
      setOpened(true);
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-sm rounded-3xl border border-amber-500/40 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 p-6 sm:p-8 text-center shadow-2xl shadow-amber-500/20 overflow-hidden">
        {/* Glow aura */}
        <div className="absolute -top-20 -left-20 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/80 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {!opened ? (
          /* PHASE 1: MYSTERY BOX WAITING TO OPEN */
          <div className="space-y-6 my-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-300 font-mono font-bold uppercase tracking-widest animate-pulse">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Milestone Unlocked!
            </div>

            <div className="relative flex justify-center py-4">
              <div 
                onClick={handleOpenChest}
                className={`relative cursor-pointer p-6 rounded-3xl bg-gradient-to-br from-amber-500/20 via-yellow-500/10 to-transparent border-2 border-amber-500/50 shadow-2xl shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all duration-300 ${
                  opening ? 'animate-bounce scale-110' : 'animate-pulse'
                }`}
              >
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-600 to-yellow-400 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/50">
                  <Gift className="w-10 h-10 animate-wiggle" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-black text-white">Mystery Reward Ready</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                You achieved a new platform milestone! Tap the reward box to reveal your badge.
              </p>
            </div>

            <button
              onClick={handleOpenChest}
              disabled={opening}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-amber-500/30 active:scale-98 transition-all"
            >
              {opening ? 'Unlocking...' : '✨ Tap to Open ✨'}
            </button>
          </div>
        ) : (
          /* PHASE 2: REVEALED BADGE CELEBRATION */
          <div className="space-y-5 my-2 animate-zoomIn">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[11px] text-emerald-300 font-mono font-bold tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> BADGE UNLOCKED!
            </div>

            <div className="relative flex justify-center py-2">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-500/30 via-yellow-500/20 to-slate-900 border-2 border-amber-400 flex items-center justify-center text-amber-300 shadow-2xl shadow-amber-500/40">
                <Icon className="w-12 h-12 drop-shadow-md" />
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-2xl font-black text-white">{badge.name}</h3>
              <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed">
                {badge.description}
              </p>
            </div>

            <div className="inline-block px-4 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono font-bold text-amber-300">
              +{badge.points} Player Points Earned!
            </div>

            <div className="pt-2 space-y-2.5">
              <button
                onClick={onViewBadges}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 active:scale-98 transition-all"
              >
                <span>View in Badges Hall</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-bold text-xs transition-colors"
              >
                Awesome!
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
