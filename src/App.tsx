import { useState, useEffect } from 'react';
import type { Role, Game, Wallet, User, UserBadge, Notification } from './types';
import { fetchGames, fetchWallet, resolveGameAPI, createGameAPI, updateGameAPI, logoutUserAPI, fetchUserProfileAPI, telegramAuthAPI, fetchUserBadgesAPI, fetchNotificationsAPI, markAllNotificationsReadAPI, markNotificationReadAPI, API_BASE_URL } from './services/api';
import { initTelegramSDK, getTelegramAuthPayload, type TelegramAuthPayload } from './services/telegramService';
import { Trophy, AlertTriangle, Home, Search, Plus, ShieldAlert, User as UserIcon, Award, Gamepad2 } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { WalletModal } from './components/WalletModal';
import { NotificationModal } from './components/NotificationModal';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { CategoryPage } from './pages/CategoryPage';
import { GameDetailPage } from './pages/GameDetailPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BadgesPage } from './pages/BadgesPage';
import { WinnerRevealModal } from './components/WinnerRevealModal';
import { BadgeUnlockModal } from './components/BadgeUnlockModal';
import { FloatingToastBanner } from './components/FloatingToastBanner';

export function App() {
  const [currentRole, setCurrentRole] = useState<Role>('USER');
  const [activeTab, setActiveTab] = useState<string>('home');
  
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  
  const [wallet, setWallet] = useState<Wallet>({ balance: 0, reservedBalance: 0, availableBalance: 0, transactions: [] });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [sellerApplicationRequest, setSellerApplicationRequest] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Live Notifications State
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Badge Unlock Celebration Modal State
  const [unlockedBadgeModal, setUnlockedBadgeModal] = useState<UserBadge | null>(null);

  // Winner Reveal modal state
  const [resolvedWinnerModal, setResolvedWinnerModal] = useState<{
    game: Game;
    winnerName: string;
    winningValue?: string;
    details?: string;
  } | null>(null);

  const performTelegramAuth = async (tgPayload?: TelegramAuthPayload) => {
    const payload = tgPayload || getTelegramAuthPayload();
    const res = await telegramAuthAPI(payload);
    if (res.success && res.user) {
      setCurrentUser(res.user);
      if (res.user.role) {
        setCurrentRole(res.user.role);
      }
      setActiveTab('home');
      if (res.wallet) setWallet(res.wallet);
      return res.user;
    }
    return null;
  };

  const checkNewBadges = async () => {
    try {
      const token = localStorage.getItem('allin_auth_token');
      if (!token) return;
      const data = await fetchUserBadgesAPI();
      if (!data || !data.badges) return;

      const seenRaw = localStorage.getItem('allin_seen_badges');
      const seenKeys: string[] = seenRaw ? JSON.parse(seenRaw) : [];

      // Find any newly earned badge not yet celebrated
      const newlyEarned = data.badges.find(b => b.earned && !seenKeys.includes(b.key));

      if (newlyEarned) {
        const allEarnedKeys = data.badges.filter(b => b.earned).map(b => b.key);
        localStorage.setItem('allin_seen_badges', JSON.stringify(allEarnedKeys));
        setUnlockedBadgeModal(newlyEarned);
      } else {
        const allEarnedKeys = data.badges.filter(b => b.earned).map(b => b.key);
        localStorage.setItem('allin_seen_badges', JSON.stringify(allEarnedKeys));
      }
    } catch (e) {
      console.warn('Failed to check badges:', e);
    }
  };

  const loadInitialData = async () => {
    try {
      const loadedGames = await fetchGames();
      setGames(loadedGames);
      const token = localStorage.getItem('allin_auth_token');
      if (token) {
        const userProfile = await fetchUserProfileAPI();
        if (userProfile) {
          setCurrentUser(userProfile);
          if (userProfile.role) setCurrentRole(userProfile.role);
        }
        const loadedWallet = await fetchWallet();
        setWallet(loadedWallet);
        await checkNewBadges();
        fetchNotificationsAPI().then(notifs => setNotifications(notifs)).catch(() => {});
      }
    } catch (e) {
      console.warn('Failed to refresh data:', e);
    }
  };

  useEffect(() => {
    initTelegramSDK();

    const initApp = async () => {
      setIsInitializing(true);
      try {
        // 1. Authenticate Telegram user
        const authenticatedUser = await performTelegramAuth();

        // 2. If Telegram auth didn't return a user, check existing session token
        if (!authenticatedUser) {
          const token = localStorage.getItem('allin_auth_token');
          if (token) {
            const userProfile = await fetchUserProfileAPI();
            if (userProfile) {
              setCurrentUser(userProfile);
              if (userProfile.role) setCurrentRole(userProfile.role);
              const loadedWallet = await fetchWallet();
              setWallet(loadedWallet);
            }
          }
        }
      } catch (err) {
        console.warn('Authentication check encountered an error:', err);
      } finally {
        await loadInitialData();
        setIsInitializing(false);
      }
    };

    initApp();

    const handleWalletUpdate = () => {
      const token = localStorage.getItem('allin_auth_token');
      if (token) {
        fetchWallet().then(w => setWallet(w));
      }
    };
    window.addEventListener('allin_wallet_updated', handleWalletUpdate);

    const notifTimer = setInterval(() => {
      const token = localStorage.getItem('allin_auth_token');
      if (token) {
        fetchNotificationsAPI().then(notifs => setNotifications(notifs)).catch(() => {});
      }
    }, 25000);

    return () => {
      window.removeEventListener('allin_wallet_updated', handleWalletUpdate);
      clearInterval(notifTimer);
    };
  }, []);

  const handleOpenNotifications = () => {
    setIsNotificationOpen(true);
    // When opened, clear the unread badge immediately and mark read
    markAllNotificationsReadAPI().catch(() => {});
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleMarkAllNotifsRead = async () => {
    await markAllNotificationsReadAPI();
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleMarkNotifRead = async (id: number) => {
    await markNotificationReadAPI(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleLogout = async () => {
    await logoutUserAPI();
    setCurrentUser(null);
    setCurrentRole('USER');
    setWallet({ balance: 0, reservedBalance: 0, availableBalance: 0, transactions: [] });
    setActiveTab('home');
    triggerToast('Logged out successfully.');
  };

  const handleSelectGame = (game: Game) => {
    setSelectedGame(game);
    setActiveTab('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddGame = async (newGame: Partial<Game>) => {
    if (newGame.id) {
      const updated = await updateGameAPI(newGame.id, {
        ...newGame,
        status: 'PENDING_APPROVAL',
        rejectionReason: ''
      });
      setGames(prev => prev.map(g => g.id === newGame.id ? (updated || {
        ...g,
        ...newGame,
        status: 'PENDING_APPROVAL',
        rejectionReason: ''
      }) : g));
      triggerToast(`Post "${newGame.title || 'Challenge'}" updated!`);
      return;
    }

    const backendCreated = await createGameAPI({
      ...newGame,
      status: 'PENDING_APPROVAL'
    });

    if (backendCreated) {
      setGames(prev => [backendCreated, ...prev]);
      triggerToast(`Competition Post "${backendCreated.title}" created successfully!`);
    } else {
      triggerToast('Failed to create competition post.');
    }
  };

  const handleApproveGame = async (gameId: number) => {
    setGames(prev => prev.map(g => g.id === gameId ? { ...g, status: 'ACTIVE', rejectionReason: '' } : g));
    try {
      await fetch(`${API_BASE_URL}/games/${gameId}/approve_game/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${localStorage.getItem('allin_auth_token')}`
        }
      });
    } catch (e) {}
    triggerToast('Game approved by admin and is now LIVE & ACTIVE!');
  };

  const handleRejectGame = async (gameId: number, reason: string) => {
    setGames(prev => prev.map(g => g.id === gameId ? { ...g, status: 'REJECTED', rejectionReason: reason } : g));
    try {
      await fetch(`${API_BASE_URL}/games/${gameId}/reject_game/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${localStorage.getItem('allin_auth_token')}`
        },
        body: JSON.stringify({ reason })
      });
    } catch (e) {}
    triggerToast(`Post rejected by admin with feedback: "${reason}"`);
  };

  const handleResolveGame = async (gameId: number) => {
    const targetGame = games.find(g => g.id === gameId);
    const res = await resolveGameAPI(gameId);

    if (res.success) {
      setGames(prev => prev.map(g => g.id === gameId ? { ...g, status: 'COMPLETED', winnerName: res.winner || 'Winner' } : g));

      if (targetGame) {
        setResolvedWinnerModal({
          game: targetGame,
          winnerName: res.winner || 'Winner',
          winningValue: res.winner ? 'Official Winning Entry' : 'Draw Result',
          details: res.details || res.message
        });
      }
      triggerToast('🏆 Backend Game Engine resolved game! Winner revealed.');
    } else {
      triggerToast(res.message || 'Failed to resolve game.');
    }
  };

  const isVercelLocalhostMisconfigured = typeof window !== 'undefined' && 
    window.location.hostname.includes('vercel.app') && 
    API_BASE_URL.includes('localhost');

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center select-none relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none animate-pulse"></div>

        {/* Futuristic Multi-layer Orb Animation */}
        <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
          <div className="absolute inset-0 rounded-2xl border-2 border-cyan-400/20 animate-ping"></div>
          <div className="absolute -inset-2 rounded-2xl border border-t-cyan-400 border-r-purple-500 border-b-transparent border-l-transparent animate-spin"></div>
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 flex items-center justify-center shadow-2xl shadow-cyan-500/40 relative z-10 animate-pulse">
            <Trophy className="w-8 h-8 text-white stroke-[2.5]" />
          </div>
        </div>

        <h2 className="text-xl font-black text-white tracking-widest flex items-center gap-1.5 uppercase">
          ALL IN <span className="text-cyan-400">GAMES</span>
        </h2>
        <div className="flex items-center gap-1.5 mt-3">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse delay-100"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse delay-200"></span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Vercel Environment Configuration Notice if VITE_API_BASE_URL was omitted in dashboard */}
      {isVercelLocalhostMisconfigured && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold flex items-center justify-center gap-2 text-center">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>Notice: Add <code>VITE_API_BASE_URL</code> in your Vercel Project Settings to your ngrok backend URL for live API sync.</span>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        currentRole={currentRole}
        currentUser={currentUser}
        onRoleChange={setCurrentRole}
        walletBalance={wallet.availableBalance ?? wallet.balance}
        onOpenWallet={() => setIsWalletOpen(true)}
        onBecomeSeller={() => {
          setActiveTab('seller');
          setSellerApplicationRequest(previous => previous + 1);
        }}
        onLogout={handleLogout}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab !== 'detail') setSelectedGame(null);
        }}
        unreadNotificationsCount={notifications.filter(n => !n.isRead).length}
        onOpenNotifications={handleOpenNotifications}
      />

      {/* Toast Notification Popup Banner */}
      <FloatingToastBanner
        statusMsg={toastMsg}
        onClearStatus={() => setToastMsg(null)}
      />

      {/* Main Container Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 pb-24 md:pb-16">
        
        {activeTab === 'home' && (
          <HomePage
            games={games}
            onSelectGame={handleSelectGame}
            onNavigateExplore={() => setActiveTab('explore')}
            currentRole={currentRole}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'explore' && (
          <ExplorePage
            games={games}
            onSelectGame={handleSelectGame}
          />
        )}

        {activeTab === 'categories' && (
          <CategoryPage
            games={games}
            onSelectGame={handleSelectGame}
          />
        )}

        {activeTab === 'detail' && selectedGame && (
          <GameDetailPage
            game={selectedGame}
            onBack={() => {
              setActiveTab('explore');
              setSelectedGame(null);
            }}
            walletBalance={wallet.availableBalance ?? wallet.balance}
            onRefreshWallet={loadInitialData}
            onDeductWallet={(fee, overrideBal) => {
              const currentAvail = wallet.availableBalance ?? wallet.balance;
              const newBal = typeof overrideBal === 'number' ? overrideBal : Math.max(0, currentAvail - fee);
              localStorage.setItem('allin_wallet_balance', newBal.toString());
              setWallet(prev => ({
                ...prev,
                balance: newBal + (prev.reservedBalance || 0),
                availableBalance: newBal
              }));
              return newBal;
            }}
            onOpenWallet={() => setIsWalletOpen(true)}
            onUpdateGame={(updated) => {
              setSelectedGame(updated);
              setGames(prev => prev.map(g => g.id === updated.id ? updated : g));
            }}
          />
        )}

        {(activeTab === 'dashboard' || activeTab === 'my_games') && (
          <UserDashboardPage
            wallet={wallet}
            onOpenWallet={() => setIsWalletOpen(true)}
            sellerApplicationRequest={sellerApplicationRequest}
            initialTab={activeTab === 'my_games' ? 'my_games' : 'profile'}
          />
        )}

        {activeTab === 'seller' && (
          <SellerDashboardPage
            games={games}
            onAddGame={handleAddGame}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboardPage
            games={games}
            onApproveGame={handleApproveGame}
            onRejectGame={handleRejectGame}
            onResolveGame={handleResolveGame}
          />
        )}

        {activeTab === 'badges' && (
          <BadgesPage
            onExploreGames={() => {
              setActiveTab('explore');
              setSelectedGame(null);
            }}
          />
        )}

      </main>

      {/* Mobile Bottom Navigation Bar (Essential for Telegram Mini App) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-slate-950/95 backdrop-blur-xl border-t border-slate-800 px-3 py-2 flex items-center justify-around text-[10px] font-bold">
        <button
          onClick={() => { setActiveTab('home'); setSelectedGame(null); }}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' ? 'text-cyan-400 font-black' : 'text-slate-400'}`}
        >
          <Home className="w-4 h-4" />
          <span>Home</span>
        </button>
        <button
          onClick={() => { setActiveTab('explore'); setSelectedGame(null); }}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'explore' ? 'text-cyan-400 font-black' : 'text-slate-400'}`}
        >
          <Search className="w-4 h-4" />
          <span>Explore</span>
        </button>
        <button
          onClick={() => { setActiveTab('my_games'); setSelectedGame(null); }}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'my_games' ? 'text-cyan-400 font-black' : 'text-slate-400'}`}
        >
          <Gamepad2 className="w-4 h-4" />
          <span>My Games</span>
        </button>
        <button
          onClick={() => { setActiveTab('badges'); setSelectedGame(null); }}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'badges' ? 'text-amber-400 font-black' : 'text-slate-400'}`}
        >
          <Award className="w-4 h-4" />
          <span>Badges</span>
        </button>
        {currentRole === 'ADMIN' && (
          <button
            onClick={() => { setActiveTab('seller'); setSelectedGame(null); }}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
              activeTab === 'seller'
                ? 'bg-purple-600 text-white font-black shadow-md shadow-purple-600/30'
                : 'text-purple-300 bg-purple-950/60 border border-purple-500/40'
            }`}
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Post Product</span>
          </button>
        )}
        {currentRole === 'ADMIN' && (
          <button
            onClick={() => { setActiveTab('admin'); setSelectedGame(null); }}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'admin' ? 'text-purple-400 font-black' : 'text-slate-400'}`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Admin</span>
          </button>
        )}
        <button
          onClick={() => { setActiveTab('dashboard'); setSelectedGame(null); }}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'dashboard' ? 'text-cyan-400 font-black' : 'text-slate-400'}`}
        >
          <UserIcon className="w-4 h-4" />
          <span>Account</span>
        </button>
      </nav>

      {/* Global Notifications Modal */}
      <NotificationModal
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        notifications={notifications}
        onMarkAllRead={handleMarkAllNotifsRead}
        onMarkRead={handleMarkNotifRead}
      />

      {/* Global Wallet Modal */}
      {isWalletOpen && (
        <WalletModal
          wallet={wallet}
          onClose={() => setIsWalletOpen(false)}
          onRefreshWallet={loadInitialData}
        />
      )}

      {/* Badge Unlock Celebration Modal */}
      {unlockedBadgeModal && (
        <BadgeUnlockModal
          badge={unlockedBadgeModal}
          onClose={() => setUnlockedBadgeModal(null)}
          onViewBadges={() => {
            setUnlockedBadgeModal(null);
            setActiveTab('badges');
            setSelectedGame(null);
          }}
        />
      )}

      {/* Winner Reveal Celebration Modal */}
      {resolvedWinnerModal && (
        <WinnerRevealModal
          game={resolvedWinnerModal.game}
          winnerName={resolvedWinnerModal.winnerName}
          winningValue={resolvedWinnerModal.winningValue}
          details={resolvedWinnerModal.details}
          onClose={() => setResolvedWinnerModal(null)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-center text-xs text-slate-500 font-mono">
        AddisGigs Games Platform Architecture • Real-Time Notification & RBAC Engine Active
      </footer>

    </div>
  );
}

export default App;
