import React from 'react';
import { createPortal } from 'react-dom';
import type { Game } from '../types';
import { IconShield, IconCheck } from './Icons';
import { GameInstructionsGuide } from './GameInstructionsGuide';

interface GameRulesModalProps {
  game: Game;
  onClose: () => void;
  onConfirmJoin: () => void;
}

export const GameRulesModal: React.FC<GameRulesModalProps> = ({
  game,
  onClose,
  onConfirmJoin,
}) => {
  const modalContent = (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-hidden">
      <div className="glass-panel max-w-3xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 space-y-6 border border-cyan-500/40 animate-fadeIn my-auto rounded-3xl">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-950 rounded-2xl border border-cyan-500/30">
              <IconShield className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-xl text-slate-100">{game.title}</h3>
              <p className="text-xs text-cyan-400 font-mono uppercase tracking-wider">Official Rules, Mechanics & Fair Play</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white font-bold text-lg p-2 rounded-xl bg-slate-900 border border-slate-800">✕</button>
        </div>

        {/* Embedded Dynamic Interactive Instructions Guide */}
        <GameInstructionsGuide game={game} />

        {/* Key Parameters Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-mono">Entry Fee:</span>
            <strong className="text-emerald-400 font-mono text-base">{game.entryFee} ETB</strong>
          </div>
          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-mono">Max Participants:</span>
            <strong className="text-cyan-300 font-mono text-base">{game.maxParticipants || 'Unlimited'}</strong>
          </div>
          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-mono">Refund Guarantee:</span>
            <span className="text-amber-400 font-semibold text-xs">100% Wallet Refund</span>
          </div>
          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-mono">Resolution:</span>
            <span className="text-purple-300 font-semibold text-xs">Earliest Bidder Breaks Ties</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl"
          >
            Close
          </button>
          <button
            onClick={onConfirmJoin}
            className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white text-xs font-black rounded-xl shadow-lg shadow-cyan-500/30 flex items-center gap-2"
          >
            <IconCheck className="w-4 h-4" />
            I Understand & Continue to Play
          </button>
        </div>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
