import React, { useState, useEffect } from 'react';
import { 
  Trophy, Medal, Award, Sparkles, Flame, Target, Zap, Lock, 
  CheckCircle2, RefreshCw, Star, Crown, ArrowUpRight
} from 'lucide-react';
import type { UserBadgeData, UserBadge } from '../types';
import { fetchUserBadgesAPI } from '../services/api';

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

interface BadgesPageProps {
  onNavigateHome?: () => void;
  onExploreGames?: () => void;
}

export const BadgesPage: React.FC<BadgesPageProps> = ({ onExploreGames }) => {
  const [badgeData, setBadgeData] = useState<UserBadgeData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [activeLeaderboard, setActiveLeaderboard] = useState<'winners' | 'games_played'>('winners');

  const loadBadges = async () => {
    setLoading(true);
    try {
      const data = await fetchUserBadgesAPI();
      if (data) {
        setBadgeData(data);
      }
    } catch (e) {
      console.error('Failed to load badges:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBadges();
  }, []);

  const unlockedCount = badgeData?.badges.filter(b => b.earned).length || 0;
  const totalCount = badgeData?.badges.length || 0;
  const unlockPercentage = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const filteredBadges = (badgeData?.badges || []).filter(badge => {
    if (filter === 'unlocked') return badge.earned;
    if (filter === 'locked') return !badge.earned;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-8 animate-fadeIn">
      {/* HERO BANNER */}
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl border border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-950 to-amber-950/40 shadow-2xl shadow-amber-950/20">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-300 font-mono font-bold uppercase tracking-[0.2em]">
              <Sparkles className="w-3 h-3 text-amber-400" /> Player Achievement Hall
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Badges & Leaderboards
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
              Earn exclusive badges, unlock prestigious player titles, and climb the platform leaderboards by joining competitions and winning prizes!
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/80 p-4 rounded-2xl border border-slate-800/80 backdrop-blur-md">
            <div className="text-right">
              <div className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Total Points</div>
              <div className="text-3xl sm:text-4xl font-black font-mono text-amber-300">
                {badgeData?.total_points || 0}
              </div>
              <div className="text-[11px] text-emerald-400 font-medium">
                {unlockedCount} / {totalCount} Unlocked ({unlockPercentage}%)
              </div>
            </div>
            <button
              onClick={loadBadges}
              disabled={loading}
              title="Refresh Badges"
              className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all active:scale-95 border border-slate-700"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="mt-6 pt-4 border-t border-slate-800/60">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
            <span>Overall Badge Completion</span>
            <span className="text-amber-300 font-bold">{unlockPercentage}% Completed</span>
          </div>
          <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 rounded-full transition-all duration-700"
              style={{ width: `${unlockPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* LEADERBOARDS SECTION */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" /> Platform Leaderboards
            </h2>
            <p className="text-xs text-slate-400">See top performing players and community champions.</p>
          </div>
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
            <button
              onClick={() => setActiveLeaderboard('winners')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeLeaderboard === 'winners' 
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🏆 Top Winners
            </button>
            <button
              onClick={() => setActiveLeaderboard('games_played')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeLeaderboard === 'games_played' 
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🎮 Most Active
            </button>
          </div>
        </div>

        {/* ACTIVE LEADERBOARD CARD */}
        {(() => {
          const config = activeLeaderboard === 'winners'
            ? { 
                title: 'Top Competition Winners', 
                subtitle: 'Ranked by total competitions won', 
                icon: Trophy, 
                color: 'text-amber-300', 
                bgGlow: 'from-amber-950/20 to-slate-900',
                border: 'border-amber-500/20',
                unit: 'wins', 
                empty: 'No competition winners recorded yet. Join games to claim the #1 spot!' 
              }
            : { 
                title: 'Most Active Competitors', 
                subtitle: 'Ranked by total games participated', 
                icon: Medal, 
                color: 'text-cyan-300', 
                bgGlow: 'from-cyan-950/20 to-slate-900',
                border: 'border-cyan-500/20',
                unit: 'games', 
                empty: 'No games played yet. Be the first to join a competition!' 
              };

          const leaderboard = badgeData?.leaderboards?.[activeLeaderboard];
          const rows = leaderboard?.rows || [];

          return (
            <div className={`p-6 rounded-3xl border ${config.border} bg-gradient-to-br ${config.bgGlow} shadow-xl space-y-4`}>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl bg-slate-900 border border-slate-800 ${config.color}`}>
                    <config.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-white">{config.title}</h3>
                    <p className="text-xs text-slate-400">{config.subtitle}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-500 uppercase font-mono">Your Rank</div>
                  <div className={`text-2xl font-black font-mono ${config.color}`}>
                    #{leaderboard?.rank || '-'}
                  </div>
                </div>
              </div>

              {rows.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 glass-panel rounded-2xl">
                  {config.empty}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {rows.map((row) => (
                    <div
                      key={`board-${activeLeaderboard}-${row.rank}-${row.username}`}
                      className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                        row.is_current_user
                          ? 'bg-cyan-950/40 border-cyan-500/50 shadow-md shadow-cyan-500/10'
                          : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <span className={`w-8 text-center font-black font-mono text-sm ${
                        row.rank === 1 ? 'text-amber-400' :
                        row.rank === 2 ? 'text-slate-300' :
                        row.rank === 3 ? 'text-amber-600' :
                        'text-slate-500'
                      }`}>
                        #{row.rank}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-xs font-black text-slate-200 uppercase border border-slate-700">
                        {row.username.slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-xs font-bold truncate ${row.is_current_user ? 'text-cyan-200' : 'text-slate-200'}`}>
                          {row.username}
                          {row.is_current_user && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {row.points} player pts
                        </div>
                      </div>
                      <div className={`text-xs font-mono font-black ${config.color} px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800`}>
                        {row.score} {config.unit}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* BADGES GRID SECTION */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" /> Badges Collection
            </h2>
            <p className="text-xs text-slate-400">Unlock achievements by hitting real gameplay milestones.</p>
          </div>

          {/* FILTER TABS */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'all'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({totalCount})
            </button>
            <button
              onClick={() => setFilter('unlocked')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'unlocked'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Unlocked ({unlockedCount})
            </button>
            <button
              onClick={() => setFilter('locked')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === 'locked'
                  ? 'bg-slate-800 text-slate-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Locked ({totalCount - unlockedCount})
            </button>
          </div>
        </div>

        {/* GRID */}
        {filteredBadges.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500 glass-panel border border-slate-800 rounded-3xl space-y-3">
            <p>No badges found matching the selected filter.</p>
            {onExploreGames && (
              <button
                onClick={onExploreGames}
                className="btn-primary text-xs px-4 py-2 inline-flex items-center gap-2"
              >
                Join Competitions to Unlock Badges <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBadges.map((badge: UserBadge) => {
              const Icon = badgeIconMap[badge.icon] || Trophy;
              const progressPct = Math.min(Math.round((badge.progress / Math.max(badge.threshold, 1)) * 100), 100);

              return (
                <div
                  key={badge.key}
                  className={`relative p-5 rounded-3xl border transition-all duration-300 ${
                    badge.earned
                      ? 'bg-gradient-to-br from-slate-900 to-amber-950/20 border-amber-500/40 shadow-lg shadow-amber-500/5 hover:border-amber-400'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 opacity-80'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                      badge.earned
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-inner shadow-amber-500/20'
                        : 'bg-slate-900 text-slate-600 border border-slate-800'
                    }`}>
                      {badge.earned ? (
                        <Icon className="w-7 h-7" />
                      ) : (
                        <Lock className="w-5 h-5 text-slate-600" />
                      )}
                    </div>

                    <div className="text-right">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-mono font-black px-2.5 py-1 rounded-full ${
                        badge.earned
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-900 text-slate-500 border border-slate-800'
                      }`}>
                        {badge.earned ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            +{badge.points} PTS
                          </>
                        ) : (
                          `+${badge.points} PTS`
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1">
                    <h3 className={`font-black text-base ${badge.earned ? 'text-white' : 'text-slate-300'}`}>
                      {badge.name}
                    </h3>
                    <p className="text-xs text-slate-400 min-h-[36px] leading-relaxed">
                      {badge.description}
                    </p>
                  </div>

                  {/* PROGRESS BAR */}
                  <div className="mt-4 space-y-1.5 pt-3 border-t border-slate-800/60">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-slate-400">
                        {badge.progress}
                        {badge.field === 'spent' ? ' ETB' : badge.field === 'win_rate' ? '%' : ''}
                        {' / '}
                        {badge.threshold}
                        {badge.field === 'spent' ? ' ETB' : badge.field === 'win_rate' ? '%' : ''}
                      </span>
                      <span className={badge.earned ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                        {progressPct}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          badge.earned
                            ? 'bg-gradient-to-r from-amber-500 to-emerald-400'
                            : 'bg-slate-700'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
