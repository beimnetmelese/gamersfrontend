import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { Wallet } from '../types';
import { submitPaymentDepositAPI, submitWithdrawalRequestAPI, fetchPaymentAccountsAPI, type PaymentAccountsConfig } from '../services/api';
import { IconWallet, IconCheck } from './Icons';

interface WalletModalProps {
  wallet: Wallet;
  onClose: () => void;
  onRefreshWallet: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  wallet,
  onClose,
  onRefreshWallet,
}) => {
  const [activeTab, setActiveTab] = useState<'balance' | 'deposit' | 'withdraw'>('balance');
  
  // Bank selection state (strictly CBE or Telebirr)
  const [bankChoice, setBankChoice] = useState<'cbe' | 'telebirr'>('cbe');
  const [amount, setAmount] = useState('130');
  const [txId, setTxId] = useState('');

  // Dynamic official payment accounts configured by admin
  const [paymentAccounts, setPaymentAccounts] = useState<PaymentAccountsConfig>({
    cbe: { accountNumber: '1000723053718', accountName: 'Beiment Melese' },
    telebirr: { accountNumber: '+251963659350', accountName: 'Beiment Melese' }
  });

  useEffect(() => {
    fetchPaymentAccountsAPI().then(acc => {
      if (acc) setPaymentAccounts(acc);
    });
  }, []);

  // Withdrawal form state
  const [wdMethod, setWdMethod] = useState('Telebirr');
  const [wdAccount, setWdAccount] = useState('');
  const [wdAccountName, setWdAccountName] = useState('');
  const [wdAmount, setWdAmount] = useState('500');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Centered Alert & Confirmation Popups
  const [resultPopup, setResultPopup] = useState<{
    type: 'deposit_success' | 'deposit_failed' | 'withdraw_success' | 'withdraw_failed';
    title: string;
    message: string;
    amount?: number;
    txId?: string;
    method?: string;
  } | null>(null);

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txId.trim()) {
      setResultPopup({
        type: 'deposit_failed',
        title: 'Missing Reference ID ⚠️',
        message: 'Please enter a valid Transaction ID / Reference Number from your bank receipt.'
      });
      return;
    }

    const parsedAmount = parseFloat(amount);
    const minDeposit = paymentAccounts?.limits?.minDeposit ?? 20;
    if (!parsedAmount || parsedAmount < minDeposit) {
      setResultPopup({
        type: 'deposit_failed',
        title: 'Minimum Amount Required ⚠️',
        message: `Minimum deposit amount is ${minDeposit} ETB.`
      });
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    const paymentMethodLabel = bankChoice === 'telebirr' 
      ? 'Telebirr Mobile Money' 
      : 'Commercial Bank of Ethiopia (CBE)';

    const res = await submitPaymentDepositAPI({
      paymentMethod: paymentMethodLabel,
      bank: bankChoice,
      transactionId: txId.trim(),
      amount: parsedAmount
    });
    
    setIsSubmitting(false);

    if (res.success) {
      setSuccessMsg(res.message);
      setTxId('');
      setResultPopup({
        type: 'deposit_success',
        title: 'Deposit Successful! 🎉',
        message: res.message || 'Your deposit has been automatically verified and credited to your wallet balance!',
        amount: parsedAmount,
        txId: txId.trim(),
        method: paymentMethodLabel
      });
      onRefreshWallet();
    } else {
      setErrorMsg(res.message);
      setResultPopup({
        type: 'deposit_failed',
        title: 'Deposit Verification Failed ⚠️',
        message: res.message || 'Payment verification failed for the selected bank. If this is unexpected, please contact support.',
        amount: parsedAmount,
        txId: txId.trim()
      });
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wdAccount.trim()) {
      setResultPopup({
        type: 'withdraw_failed',
        title: 'Missing Account Number ⚠️',
        message: 'Please enter your account number or phone number for the withdrawal payout.'
      });
      return;
    }
    const amt = parseFloat(wdAmount) || 0;
    const minWithdrawal = paymentAccounts?.limits?.minWithdrawal ?? 100;
    if (amt < minWithdrawal) {
      setResultPopup({
        type: 'withdraw_failed',
        title: 'Minimum Amount Required ⚠️',
        message: `Minimum withdrawal amount is ${minWithdrawal} ETB.`
      });
      return;
    }
    if (amt > (wallet.availableBalance ?? wallet.balance)) {
      setResultPopup({
        type: 'withdraw_failed',
        title: 'Insufficient Balance ⚠️',
        message: `Insufficient available balance. You requested ${amt} ETB, but your available balance is ${(wallet.availableBalance ?? wallet.balance).toLocaleString()} ETB.`
      });
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    const res = await submitWithdrawalRequestAPI({
      withdrawalMethod: wdMethod,
      accountNumber: wdAccount.trim(),
      accountName: wdAccountName.trim(),
      amount: amt
    });
    setIsSubmitting(false);

    if (res.success) {
      setSuccessMsg(res.message);
      setResultPopup({
        type: 'withdraw_success',
        title: 'Withdrawal Submitted! 💸',
        message: res.message || `Your withdrawal request of ${amt} ETB has been submitted successfully and funds are reserved.`,
        amount: amt,
        method: wdMethod
      });
      setWdAccount('');
      setWdAccountName('');
      onRefreshWallet();
    } else {
      setErrorMsg(res.message);
      setResultPopup({
        type: 'withdraw_failed',
        title: 'Withdrawal Request Failed ⚠️',
        message: res.message || 'Failed to submit withdrawal request. Please check your account details and try again.'
      });
    }
  };

  const modalContent = (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-hidden"
    >
      <div className="bg-slate-900 max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-6 border border-slate-700/80 rounded-3xl shadow-2xl my-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-950 rounded-xl border border-cyan-500/30">
              <IconWallet className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-xl text-slate-100">Wallet & Instant Deposit Verification</h3>
              <p className="text-xs text-cyan-400 font-mono">Direct Automated Verification • Bank & Telebirr Receipts</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white font-bold text-lg">✕</button>
        </div>

        {/* Balance Card Banner */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 shadow-inner">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Available Balance</span>
            <span className="text-3xl font-black font-mono text-gradient">{(wallet.availableBalance ?? wallet.balance).toLocaleString()} ETB</span>
            <div className="flex gap-4 text-xs font-mono text-slate-400 pt-1">
              <span>Total: <strong className="text-slate-200">{wallet.balance.toLocaleString()} ETB</strong></span>
              <span>Reserved: <strong className="text-amber-400">{(wallet.reservedBalance || 0).toLocaleString()} ETB</strong></span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { setActiveTab('balance'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'balance'
                  ? 'bg-cyan-500 text-slate-950 font-extrabold'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Ledger
            </button>
            <button
              onClick={() => { setActiveTab('deposit'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'deposit'
                  ? 'bg-purple-600 text-white font-extrabold'
                  : 'bg-purple-950/60 text-purple-300 hover:bg-purple-900/80 border border-purple-500/30'
              }`}
            >
              + Add Money
            </button>
            <button
              onClick={() => { setActiveTab('withdraw'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'withdraw'
                  ? 'bg-emerald-600 text-white font-extrabold'
                  : 'bg-emerald-950/60 text-emerald-300 hover:bg-emerald-900/80 border border-emerald-500/30'
              }`}
            >
              💸 Withdraw
            </button>
          </div>
        </div>

        {/* Tab 1: Ledger History */}
        {activeTab === 'balance' && (
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Recent Wallet Transactions:</h4>
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {wallet.transactions.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">No transactions recorded yet.</div>
              ) : (
                wallet.transactions.map((tx) => {
                  const isRejected = tx.status === 'REJECTED' || tx.status === 'CANCELLED';
                  const isCompleted = tx.status === 'COMPLETED';
                  const isPending = tx.status === 'PENDING';

                  return (
                    <div
                      key={tx.id}
                      className={`p-3 rounded-xl border text-xs space-y-2 transition-all ${
                        isRejected
                          ? 'bg-rose-950/20 border-rose-500/30'
                          : isPending
                          ? 'bg-amber-950/20 border-amber-500/30'
                          : 'bg-slate-900/70 border-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-200 flex items-center gap-2 flex-wrap">
                            <span>{tx.note || tx.transactionType}</span>
                            {isCompleted && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 font-mono font-bold">
                                ✓ Approved
                              </span>
                            )}
                            {isRejected && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-rose-950/90 text-rose-300 border border-rose-500/40 font-mono font-bold">
                                ✕ Rejected
                              </span>
                            )}
                            {isPending && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950/90 text-amber-300 border border-amber-500/40 font-mono font-bold">
                                ⏳ Pending Approval
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            Ref: {tx.referenceId || 'N/A'} • {new Date(tx.createdAt).toLocaleDateString()}
                          </div>
                        </div>

                        <span className={`font-mono font-bold text-sm shrink-0 ${tx.amount > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {tx.amount > 0 ? `+${tx.amount}` : tx.amount} ETB
                        </span>
                      </div>

                      {/* Display Rejection Reason if Rejected */}
                      {isRejected && (tx.rejectionReason || (tx.note && tx.note.toLowerCase().includes('reject'))) && (
                        <div className="p-2 bg-rose-950/60 border border-rose-500/40 rounded-lg text-[11px] text-rose-200 font-sans flex items-start gap-1.5 leading-relaxed">
                          <span className="text-rose-400 font-bold shrink-0">Reason:</span>
                          <span>{tx.rejectionReason || tx.note}</span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Add Money / Automated Verification */}
        {activeTab === 'deposit' && (
          <form onSubmit={handleDepositSubmit} className="space-y-4">
            {successMsg && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 flex items-center gap-2 font-semibold">
                <IconCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="p-4 bg-rose-950/90 border border-rose-500/50 rounded-2xl text-xs text-rose-200 space-y-2">
                <div className="flex items-start gap-2 font-semibold">
                  <span className="text-rose-400 text-sm">⚠️</span>
                  <span>{errorMsg}</span>
                </div>
                <div className="pt-2 flex items-center justify-between border-t border-rose-900/50 text-[11px]">
                  <span className="text-rose-300 font-sans">Need help verifying your deposit?</span>
                  <a
                    href="https://t.me/AddisGigs1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg transition-all shadow"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
                    </svg>
                    <span>Contact Support @AddisGigs1</span>
                  </a>
                </div>
              </div>
            )}

            {/* Explicit Bank Selection Priority */}
            <div className="space-y-2">
              <label className="text-slate-200 text-xs font-bold uppercase tracking-wider block">
                1. Select Targeted Bank / Payment Gateway:
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setBankChoice('cbe')}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                    bankChoice === 'cbe'
                      ? 'bg-purple-950/80 border-purple-500 text-white shadow-lg shadow-purple-950/50'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${bankChoice === 'cbe' ? 'border-purple-400 bg-purple-500' : 'border-slate-600'}`}>
                    {bankChoice === 'cbe' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                  <div className="space-y-0.5">
                    <div className="font-bold text-xs text-slate-100">Commercial Bank of Ethiopia (CBE)</div>
                    <div className="text-[11px] font-mono text-purple-300 font-semibold">Acc: {paymentAccounts.cbe.accountNumber}</div>
                    <div className="text-[10px] text-slate-300">Name: <strong className="text-white font-sans">{paymentAccounts.cbe.accountName}</strong></div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setBankChoice('telebirr')}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                    bankChoice === 'telebirr'
                      ? 'bg-cyan-950/80 border-cyan-500 text-white shadow-lg shadow-cyan-950/50'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${bankChoice === 'telebirr' ? 'border-cyan-400 bg-cyan-500' : 'border-slate-600'}`}>
                    {bankChoice === 'telebirr' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                  <div className="space-y-0.5">
                    <div className="font-bold text-xs text-slate-100">Telebirr Mobile Money</div>
                    <div className="text-[11px] font-mono text-cyan-300 font-semibold">Acc: {paymentAccounts.telebirr.accountNumber}</div>
                    <div className="text-[10px] text-slate-300">Name: <strong className="text-white font-sans">{paymentAccounts.telebirr.accountName}</strong></div>
                  </div>
                </button>
              </div>

              {/* Step-by-Step Receipt Instructions */}
              <div className="p-3.5 bg-slate-950/90 border border-slate-800 rounded-2xl space-y-2 text-xs font-sans">
                <div className="flex items-center gap-2 font-bold text-slate-200">
                  <span className="w-5 h-5 rounded-full bg-purple-600/30 text-purple-300 border border-purple-500/40 flex items-center justify-center text-[11px] font-mono font-black">ℹ️</span>
                  <span>How to verify your deposit instantly:</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-300 text-[11px] leading-relaxed">
                  <li>Transfer the desired amount to our official {bankChoice === 'cbe' ? 'CBE account' : 'Telebirr account'} listed above.</li>
                  <li>When you receive the confirmation SMS from {bankChoice === 'cbe' ? 'CBE' : 'Telebirr'}, <strong>copy the receipt link (URL)</strong> inside the message.</li>
                  <li>Paste the entire link (or the ID) into the Reference box below — no need to type tedious IDs!</li>
                </ol>
                <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800/80 space-y-1 text-[11px]">
                  <span className="text-slate-400 block font-mono">Example receipt link for {bankChoice === 'cbe' ? 'CBE' : 'Telebirr'}:</span>
                  <div className="font-mono text-cyan-300 break-all select-all font-semibold bg-slate-950 px-2 py-1 rounded border border-slate-800">
                    {bankChoice === 'cbe' 
                      ? 'https://mbreciept.cbe.com.et/v2-hfHCxOariKerRxDNGmX6'
                      : 'https://transactioninfo.ethiotelecom.et/receipt/DKR0PJFRLI'}
                  </div>
                </div>
                <div className="pt-1 flex items-center justify-between text-[11px] border-t border-slate-800/60">
                  <span className="text-slate-400">Prefer manual verification? Send screenshot to:</span>
                  <a
                    href="https://t.me/AddisGigs1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>@AddisGigs1</span>
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">2. Transferred Amount (ETB):</label>
                <input
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full h-10 bg-slate-900 border border-slate-700 rounded-lg px-3 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-sm"
                  placeholder="e.g. 130"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">3. Receipt Link or Reference Number:</label>
                <input
                  type="text"
                  required
                  value={txId}
                  onChange={(e) => setTxId(e.target.value)}
                  placeholder={bankChoice === 'cbe' ? 'Paste CBE receipt URL or ID...' : 'Paste Telebirr receipt URL or ID...'}
                  className="w-full h-10 bg-slate-900 border border-slate-700 rounded-lg px-3 text-slate-200 font-mono text-xs focus:outline-none focus:border-cyan-500 placeholder-slate-600"
                />
              </div>
            </div>

            {/* Target Account Details Display */}
            <div className="p-3.5 bg-slate-950/90 border border-purple-500/40 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-200 font-sans">Official Platform Deposit Accounts:</span>
                <a
                  href="https://t.me/AddisGigs1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 font-mono hover:underline"
                >
                  <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
                  </svg>
                  <span>Telegram: @AddisGigs1</span>
                </a>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 space-y-0.5">
                  <div className="text-[10px] text-purple-400 font-sans font-bold uppercase">Commercial Bank of Ethiopia (CBE)</div>
                  <div className="text-slate-300 text-[11px]">Holder: <strong className="text-slate-100 font-sans">{paymentAccounts.cbe.accountName}</strong></div>
                  <div className="text-slate-300 text-[11px]">Acc No: <strong className="text-amber-300 font-bold">{paymentAccounts.cbe.accountNumber}</strong></div>
                </div>

                <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 space-y-0.5">
                  <div className="text-[10px] text-cyan-400 font-sans font-bold uppercase">Telebirr Mobile Money</div>
                  <div className="text-slate-300 text-[11px]">Holder: <strong className="text-slate-100 font-sans">{paymentAccounts.telebirr.accountName}</strong></div>
                  <div className="text-slate-300 text-[11px]">Acc No: <strong className="text-cyan-300 font-bold">{paymentAccounts.telebirr.accountNumber}</strong></div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying Receipt...</span>
                  </>
                ) : (
                  'Verify & Instant Credit Wallet'
                )}
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Withdrawal Request */}
        {activeTab === 'withdraw' && (
          <form onSubmit={handleWithdrawSubmit} className="space-y-4">
            {successMsg && (
              <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
                <IconCheck className="w-4 h-4 text-emerald-400" />
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl text-xs text-rose-300">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Withdrawal Payout Method:</label>
                <select
                  value={wdMethod}
                  onChange={(e) => setWdMethod(e.target.value)}
                  className="w-full h-10 bg-slate-900 border border-slate-700 rounded-lg px-3 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Telebirr">Telebirr Mobile Account</option>
                  <option value="CBE Birr">CBE Birr Account</option>
                  <option value="Bank Transfer">Commercial Bank of Ethiopia (CBE)</option>
                  <option value="Awash Birr">Awash Bank Account</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Amount to Withdraw (ETB):</label>
                <input
                  type="number"
                  min={paymentAccounts?.limits?.minWithdrawal ?? 100}
                  max={wallet.availableBalance ?? wallet.balance}
                  placeholder={`Min ${paymentAccounts?.limits?.minWithdrawal ?? 100} ETB`}
                  value={wdAmount}
                  onChange={(e) => setWdAmount(e.target.value)}
                  className="w-full h-10 bg-slate-900 border border-slate-700 rounded-lg px-3 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Account / Phone Number:</label>
                <input
                  type="text"
                  required
                  value={wdAccount}
                  onChange={(e) => setWdAccount(e.target.value)}
                  placeholder="e.g. 0911223344 or 100012345678"
                  className="w-full h-10 bg-slate-900 border border-slate-700 rounded-lg px-3 text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Account Holder Name (Optional):</label>
                <input
                  type="text"
                  value={wdAccountName}
                  onChange={(e) => setWdAccountName(e.target.value)}
                  placeholder="e.g. Abebe Bikila"
                  className="w-full h-10 bg-slate-900 border border-slate-700 rounded-lg px-3 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <span className="text-[10px] text-slate-500 block">Funds will be safely reserved until admin payout approval.</span>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30"
              >
                {isSubmitting ? 'Submitting Request...' : 'Submit Withdrawal Request'}
              </button>
            </div>
          </form>
        )}

      </div>

      {/* Centered Result & Support Popup Modal */}
      {resultPopup && (
        <div
          className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn"
          onClick={(e) => { if (e.target === e.currentTarget) setResultPopup(null); }}
        >
          <div className="bg-slate-900 border border-slate-700/90 rounded-3xl p-6 max-w-sm w-full space-y-5 shadow-2xl text-center relative animate-scaleUp">
            
            {/* Status Icon */}
            <div className="mx-auto flex items-center justify-center">
              {resultPopup.type.includes('success') ? (
                <div className="w-16 h-16 rounded-full bg-emerald-950/80 border-2 border-emerald-500/50 flex items-center justify-center text-emerald-400 text-3xl shadow-lg shadow-emerald-500/20">
                  ✓
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-rose-950/80 border-2 border-rose-500/50 flex items-center justify-center text-rose-400 text-3xl shadow-lg shadow-rose-500/20">
                  ⚠️
                </div>
              )}
            </div>

            {/* Title & Message */}
            <div className="space-y-2">
              <h3 className={`text-lg font-black ${resultPopup.type.includes('success') ? 'text-emerald-300' : 'text-rose-300'}`}>
                {resultPopup.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {resultPopup.message}
              </p>
            </div>

            {/* Details card */}
            {(resultPopup.amount || resultPopup.txId || resultPopup.method) && (
              <div className="p-3 bg-slate-950/80 rounded-2xl border border-slate-800 text-xs font-mono space-y-1.5 text-left">
                {resultPopup.amount && (
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-500">Amount:</span>
                    <strong className="text-emerald-400">{resultPopup.amount.toLocaleString()} ETB</strong>
                  </div>
                )}
                {resultPopup.method && (
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-500">Method:</span>
                    <strong className="text-slate-200">{resultPopup.method}</strong>
                  </div>
                )}
                {resultPopup.txId && (
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-500">Reference:</span>
                    <strong className="text-cyan-400 truncate max-w-[170px]">{resultPopup.txId}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              {resultPopup.type.includes('failed') && (
                <a
                  href="https://t.me/AddisGigs1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition-all block"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
                  </svg>
                  <span>Contact Support @AddisGigs1</span>
                </a>
              )}

              <button
                onClick={() => {
                  const wasSuccess = resultPopup.type.includes('success');
                  setResultPopup(null);
                  if (wasSuccess) {
                    setActiveTab('balance');
                  }
                }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
                  resultPopup.type.includes('success')
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
              >
                {resultPopup.type.includes('success') ? 'View in Ledger' : 'Dismiss'}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );

  return createPortal(modalContent, document.body);
};
