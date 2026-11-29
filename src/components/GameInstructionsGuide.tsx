import React, { useState } from 'react';
import { 
  HelpCircle, ShieldCheck, Trophy, Sparkles, Clock, 
  Gift, CheckCircle2, AlertTriangle, Layers,
  Zap, Award, PhoneCall, Bot
} from 'lucide-react';
import type { Game, GameType } from '../types';

interface GameInstructionsGuideProps {
  game: Game;
}

interface GameTypeGuide {
  title: string;
  tagline: string;
  badge: string;
  badgeColor: string;
  steps: Array<{
    number: string;
    title: string;
    description: string;
    icon: React.ElementType;
  }>;
  winningCriteria: {
    headline: string;
    details: string;
    example: string;
    tieBreaker: string;
  };
  proTips: string[];
}

const GAME_GUIDES: Partial<Record<GameType, GameTypeGuide>> = {
  TREASURE_BOX: {
    title: 'Treasure Box Challenge',
    tagline: 'Choose your lucky box from the grid and claim the hidden grand prize!',
    badge: 'Lucky Box Selection',
    badgeColor: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
    steps: [
      {
        number: '01',
        title: 'Inspect Available Boxes',
        description: 'Browse the numbered boxes on the board. Available boxes are selectable, while occupied boxes show other players\' reserved spots.',
        icon: Layers
      },
      {
        number: '02',
        title: 'Select Your Number',
        description: 'Click on your lucky box number to select it. The selected box will glow and highlight your choice.',
        icon: Sparkles
      },
      {
        number: '03',
        title: 'Confirm Wallet Entry',
        description: 'Review the entry fee and confirm your entry. The fee is safely deducted from your available ETB wallet balance.',
        icon: Zap
      },
      {
        number: '04',
        title: 'Timer & Winner Reveal',
        description: 'When the competition timer ends or all boxes are filled, the server engine reveals the winning box and awards the product!',
        icon: Trophy
      }
    ],
    winningCriteria: {
      headline: 'Deterministic Secret Box Resolution',
      details: 'The system deterministically picks the winning box among valid participant selections using a cryptographic seed tied to the competition.',
      example: 'If 20 players pick boxes and Box #7 is resolved as the winning box, the player holding Box #7 instantly wins the product.',
      tieBreaker: 'If duplicate box entries are allowed and multiple players choose the same winning box, the Earliest Bidder (first timestamp recorded) breaks the tie and wins!'
    },
    proTips: [
      'Enter early: in the event of any tie, the player who locked in their bid first wins.',
      'Check your balance before bidding to ensure instant confirmation without delays.'
    ]
  },

  LOWEST_UNIQUE: {
    title: 'Lowest Unique Number Auction',
    tagline: 'Strategic reverse auction: Pick the lowest number that NO OTHER PLAYER selects!',
    badge: 'Strategic Reverse Auction',
    badgeColor: 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10',
    steps: [
      {
        number: '01',
        title: 'Choose a Positive Number',
        description: 'Pick an integer (e.g. 1, 2, 3...) that you predict other competitors will overlook or avoid.',
        icon: Layers
      },
      {
        number: '02',
        title: 'Avoid Popular Numbers',
        description: 'Numbers like 1, 2, or 7 are often chosen by multiple players. If even two players pick the same number, that number is disqualified from being unique!',
        icon: AlertTriangle
      },
      {
        number: '03',
        title: 'Lock In Your Secret Bid',
        description: 'Confirm your choice with your wallet entry fee. Your submission is recorded securely in the competition ledger.',
        icon: Zap
      },
      {
        number: '04',
        title: 'Automatic Calculation',
        description: 'When bidding ends, the system checks all entries, eliminates any duplicate numbers, and awards the lowest unique pick.',
        icon: Trophy
      }
    ],
    winningCriteria: {
      headline: 'Smallest Strictly Unique Integer Wins',
      details: 'A number is "unique" if and only if exactly ONE player selected it. Among all unique numbers chosen, the smallest number wins.',
      example: 'If Player A chooses 1, Player B chooses 1, Player C chooses 2, and Player D chooses 3: 1 is duplicate (disqualified). The unique numbers are 2 and 3. Player C wins because 2 is the lowest unique number!',
      tieBreaker: 'If no player manages to choose a strictly unique number, the player who chose the lowest number overall with the earliest submission timestamp wins!'
    },
    proTips: [
      'Do not rush into pick #1 immediately, as other players often choose it and duplicate it.',
      'Think psychologically: choose modest numbers between 3 and 15 that others might skip.'
    ]
  },

  HIGHEST_CARD: {
    title: 'Highest Card Draw Challenge',
    tagline: 'Test your luck with the classic card deck: Draw the highest rank to win!',
    badge: 'Card Rank Showdown',
    badgeColor: 'text-purple-400 border-purple-500/40 bg-purple-500/10',
    steps: [
      {
        number: '01',
        title: 'Draw from the Deck',
        description: 'Pick a card from the deck. Cards range from 2 up through 10, Jack (J), Queen (Q), King (K), and Ace (A).',
        icon: Layers
      },
      {
        number: '02',
        title: 'Understand Card Hierarchy',
        description: 'Ace is the highest card in the game (Rank 14), followed by King (13), Queen (12), and Jack (11).',
        icon: Award
      },
      {
        number: '03',
        title: 'Confirm and Lock Choice',
        description: 'Submit your entry fee to lock your card. Your card is stamped with an official timestamp in the competition ledger.',
        icon: Zap
      },
      {
        number: '04',
        title: 'Showdown at Timer Close',
        description: 'When time expires, the player holding the highest ranking card is crowned champion and wins the prize.',
        icon: Trophy
      }
    ],
    winningCriteria: {
      headline: 'Rank Hierarchy: Ace > King > Queen > Jack > 10..2',
      details: 'Cards are ranked strictly by numerical weight from 14 (Ace) down to 2. The highest rank takes the pot.',
      example: 'If Player A holds King (13), Player B holds Queen (12), and Player C holds Ace (14), Player C is the undisputed winner.',
      tieBreaker: 'If multiple players draw the highest rank (e.g. multiple Aces), the Earliest Bidder tie-breaker awards victory to whoever submitted their entry first!'
    },
    proTips: [
      'Enter early in the competition so your timestamp gives you priority if multiple players draw an Ace or King.'
    ]
  },

  SECRET_NUMBER: {
    title: 'Secret Number Closest Guess',
    tagline: 'Guess the secret target number: The closest prediction takes the prize!',
    badge: 'Precision Prediction',
    badgeColor: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
    steps: [
      {
        number: '01',
        title: 'Review the Range',
        description: 'Check the target range (typically 1 to 500). The secret number has already been cryptographically hashed and sealed.',
        icon: Layers
      },
      {
        number: '02',
        title: 'Submit Your Guess',
        description: 'Enter your predicted integer. Make sure your guess is within the valid range.',
        icon: Sparkles
      },
      {
        number: '03',
        title: 'Pay Competition Entry',
        description: 'Confirm your entry fee from your wallet. Your guess is permanently registered for this competition.',
        icon: Zap
      },
      {
        number: '04',
        title: 'Target Reveal',
        description: 'At the end of the countdown, the secret target is unsealed, and mathematical distance (|guess - target|) determines the winner.',
        icon: Trophy
      }
    ],
    winningCriteria: {
      headline: 'Smallest Mathematical Difference to Secret Target',
      details: 'The player whose guess has the minimum absolute deviation (|guess - target|) is declared winner.',
      example: 'If the secret target is 250, and Player A guesses 248 (diff 2) while Player B guesses 255 (diff 5), Player A wins!',
      tieBreaker: 'If two players have the exact same distance (e.g. guesses 248 and 252 for target 250), the earliest entry timestamp wins.'
    },
    proTips: [
      'Carefully consider whether target numbers are centered or random, and enter early to break potential ties.'
    ]
  },

  PRECISION_TIMER: {
    title: 'Precision Stopwatch Reflex Challenge',
    tagline: 'Pure skill & reflexes: Stop the timer as close as possible to the target second!',
    badge: 'Reflex & Skill Challenge',
    badgeColor: 'text-yellow-400 border-yellow-500/40 bg-yellow-500/10',
    steps: [
      {
        number: '01',
        title: 'Unlock Attempt with Entry Fee',
        description: 'Pay the entry fee to unlock the high-speed millisecond precision stopwatch.',
        icon: Zap
      },
      {
        number: '02',
        title: 'Start the Stopwatch',
        description: 'Tap the START button. The digital millisecond clock will start ticking toward the target time (e.g. 5.000s).',
        icon: Clock
      },
      {
        number: '03',
        title: 'Stop at the Exact Millisecond',
        description: 'Focus your eyes and tap STOP as close to the target as humanly possible! Your delta in milliseconds (+/- ms) is recorded.',
        icon: TargetIcon
      },
      {
        number: '04',
        title: 'Climb the Leaderboard',
        description: 'The player with the smallest millisecond delta from the target second wins the prize when the timer closes.',
        icon: Trophy
      }
    ],
    winningCriteria: {
      headline: 'Smallest Millisecond Deviation (|delta_ms|)',
      details: 'The player whose stopped time has the smallest absolute difference to the target second is declared the champion.',
      example: 'If target is 5.000s, Player A stops at 5.012s (+12ms) and Player B stops at 4.975s (-25ms), Player A wins with a 12ms delta!',
      tieBreaker: 'If two players achieve the exact same millisecond score, the player who completed their attempt first breaks the tie.'
    },
    proTips: [
      'Focus on muscle rhythm: count the beats in your head to hit the exact millisecond threshold.',
      'You can re-attempt by paying another entry fee to improve your millisecond score!'
    ]
  }
};

function TargetIcon(props: any) {
  return (
    <svg 
      {...props} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10"/>
      <circle cx="12" cy="12" r="6"/>
      <circle cx="12" cy="12" r="2"/>
    </svg>
  );
}

export const GameInstructionsGuide: React.FC<GameInstructionsGuideProps> = ({ game }) => {
  const [activeTab, setActiveTab] = useState<'how_to_play' | 'winning_rules' | 'fulfillment'>('how_to_play');

  const guide: GameTypeGuide = (GAME_GUIDES[game.gameType] || GAME_GUIDES.TREASURE_BOX)!;

  return (
    <div className="rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 p-5 sm:p-7 space-y-6 shadow-2xl">
      {/* SECTION HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${guide.badgeColor}`}>
              {guide.badge}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Engine: {game.gameType.replace(/_/g, ' ')}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-cyan-400" />
            {guide.title} — How to Play & Rules
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
            {guide.tagline}
          </p>
        </div>

        {/* TAB SWITCHER */}
        <div className="flex bg-slate-900 p-1 rounded-2xl border border-slate-800 self-start sm:self-auto shrink-0">
          <button
            onClick={() => setActiveTab('how_to_play')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'how_to_play'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            How to Play
          </button>
          <button
            onClick={() => setActiveTab('winning_rules')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'winning_rules'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Winning Rules
          </button>
          <button
            onClick={() => setActiveTab('fulfillment')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'fulfillment'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Delivery & Refunds
          </button>
        </div>
      </div>

      {/* TAB 1: HOW TO PLAY (STEP BY STEP) */}
      {activeTab === 'how_to_play' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {guide.steps.map((step) => {
              const StepIcon = step.icon;
              return (
                <div
                  key={step.number}
                  className="relative p-5 rounded-2xl bg-slate-950/80 border border-slate-800/80 hover:border-slate-700 transition-all space-y-3 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black font-mono text-slate-700 group-hover:text-cyan-400/50 transition-colors">
                      {step.number}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                      <StepIcon className="w-5 h-5" />
                    </div>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-sm text-white">
                      {step.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* PRO TIPS BANNER */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/30 to-purple-950/20 border border-cyan-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-500/20 rounded-xl text-cyan-300 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Pro Strategy & Tips
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {guide.proTips[0]}
                </div>
              </div>
            </div>

            <div className="text-xs font-mono text-cyan-300 font-bold px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 shrink-0 self-start sm:self-auto">
              Entry: {game.entryFee} ETB
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WINNING CRITERIA & TIE-BREAKER */}
      {activeTab === 'winning_rules' && (
        <div className="space-y-5 animate-fadeIn">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-purple-950/20 border border-purple-500/30 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-purple-400 uppercase tracking-widest">
                  Official Algorithm
                </span>
                <h4 className="text-lg font-black text-white">
                  {guide.winningCriteria.headline}
                </h4>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {guide.winningCriteria.details}
            </p>

            {/* REAL EXAMPLE BOX */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-1">
              <div className="text-[11px] text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Practical Example:
              </div>
              <p className="text-slate-300 leading-relaxed font-sans text-xs">
                {guide.winningCriteria.example}
              </p>
            </div>
          </div>

          {/* TIE BREAKER GUARANTEE CARD */}
          <div className="p-5 rounded-2xl bg-slate-950/90 border border-amber-500/30 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Clock className="w-4 h-4" />
              <span>Earliest Bidder Tie-Breaker Rule</span>
              <span className="ml-auto text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Fair-Play Certified
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {guide.winningCriteria.tieBreaker} Every transaction in our platform is cryptographically timestamped down to the exact millisecond upon confirmation.
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: DELIVERY & REFUND GUARANTEE */}
      {activeTab === 'fulfillment' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Delivery card */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-emerald-500/30 space-y-3">
              <div className="flex items-center gap-2.5 text-emerald-400 font-extrabold text-sm">
                <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30">
                  <Gift className="w-5 h-5" />
                </div>
                <span>Prize Fulfillment & Coordination</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                When you win a physical prize (e.g. {game.product.title}):
              </p>
              <ul className="text-xs text-slate-400 space-y-2 font-sans">
                <li className="flex items-start gap-2">
                  <Bot className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>The Telegram Bot immediately notifies you with your victory confirmation.</span>
                </li>
                <li className="flex items-start gap-2">
                  <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Our support team reaches out to your registered phone number to verify your preferred delivery address.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>The prize is shipped directly to you or prepared for pickup in Addis Ababa.</span>
                </li>
              </ul>
            </div>

            {/* Refund Guarantee card */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-cyan-500/30 space-y-3">
              <div className="flex items-center gap-2.5 text-cyan-400 font-extrabold text-sm">
                <div className="p-2 rounded-xl bg-cyan-500/20 border border-cyan-500/30">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span>100% Refund Protection Guarantee</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Your funds are safe under all circumstances:
              </p>
              <ul className="text-xs text-slate-400 space-y-2 font-sans">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>If a competition does not reach the required quorum or gets cancelled by administration, <strong>100% of your entry fee is automatically refunded</strong> back to your wallet.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>Refunded balances can be instantly used to join any other game or withdrawn.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>Complete transparency: all transactions and refunds are logged in your Account Ledger.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
