'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../../store/auth';
import { 
  CreditCard, 
  Coins, 
  DollarSign, 
  PlusCircle, 
  Trash2, 
  TrendingUp, 
  ArrowUpRight, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Wallet, 
  Smartphone, 
  Building2, 
  FileText, 
  History 
} from 'lucide-react';
import PremiumCard from '../../../../components/ui/PremiumCard';
import Badge from '../../../../components/ui/Badge';

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank' | 'jazzcash' | 'easypaisa';
  title: string;
  subtitle: string;
  isPrimary: boolean;
}

interface Transaction {
  id: string;
  type: 'payout' | 'earnings' | 'refund';
  amount: number;
  date: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  recipient: string;
}

export default function TutorPaymentsPage() {
  const { accessToken } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('150.00');

  // Payout balance state
  const [balances, setBalances] = useState({
    available: 345.80,
    pending: 120.00,
    withdrawn: 1420.50
  });

  // Registered payment methods state
  const [methods, setMethods] = useState<PaymentMethod[]>([
    {
      id: 'm1',
      type: 'card',
      title: 'Visa Ending in 4242',
      subtitle: 'Expires 12/28',
      isPrimary: true
    },
    {
      id: 'm2',
      type: 'jazzcash',
      title: 'JazzCash Wallet (+92 300 *** 4567)',
      subtitle: 'Pakistan Local Channel',
      isPrimary: false
    },
    {
      id: 'm3',
      type: 'easypaisa',
      title: 'EasyPaisa Wallet (+92 312 *** 9876)',
      subtitle: 'Pakistan Local Channel',
      isPrimary: false
    }
  ]);

  // Transaction Ledger State
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 'tx109',
      type: 'payout',
      amount: 450.00,
      date: '2026-05-18T14:30:00Z',
      status: 'COMPLETED',
      recipient: 'Visa **** 4242'
    },
    {
      id: 'tx108',
      type: 'earnings',
      amount: 99.99,
      date: '2026-05-17T09:15:00Z',
      status: 'COMPLETED',
      recipient: 'Course Sale: NextJS Complete Cohort'
    },
    {
      id: 'tx107',
      type: 'earnings',
      amount: 45.00,
      date: '2026-05-16T18:00:00Z',
      status: 'COMPLETED',
      recipient: 'Tutor Session: Ali Hassan'
    },
    {
      id: 'tx106',
      type: 'payout',
      amount: 250.00,
      date: '2026-05-10T12:00:00Z',
      status: 'COMPLETED',
      recipient: 'JazzCash Wallet'
    }
  ]);

  // Add payment method form state
  const [showAddMethod, setShowAddMethod] = useState(false);
  const [newMethodType, setNewMethodType] = useState<'card' | 'bank' | 'jazzcash' | 'easypaisa'>('card');
  const [newMethodTitle, setNewMethodTitle] = useState('');
  const [newMethodSubtitle, setNewMethodSubtitle] = useState('');

  const handleAddPaymentMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMethodTitle) return;

    const newMethod: PaymentMethod = {
      id: `m_${Math.random().toString(36).substring(2, 9)}`,
      type: newMethodType,
      title: newMethodTitle,
      subtitle: newMethodSubtitle || (newMethodType === 'card' ? 'Expires 05/30' : 'Local Channel link'),
      isPrimary: methods.length === 0
    };

    setMethods(prev => [...prev, newMethod]);
    setShowAddMethod(false);
    setNewMethodTitle('');
    setNewMethodSubtitle('');
  };

  const handleDeleteMethod = (id: string) => {
    setMethods(prev => prev.filter(m => m.id !== id));
  };

  const handleSetPrimary = (id: string) => {
    setMethods(prev => prev.map(m => ({ ...m, isPrimary: m.id === id })));
  };

  const handleWithdrawalRequest = () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0 || amount > balances.available) {
      alert('Invalid withdrawal amount request.');
      return;
    }

    setWithdrawing(true);
    setWithdrawSuccess(false);

    // Simulate fintech routing settlement API call
    setTimeout(() => {
      const primaryMethod = methods.find(m => m.isPrimary);
      const recipientLabel = primaryMethod ? primaryMethod.title : 'Primary Bank Settlement Account';

      // Create past transaction
      const newTx: Transaction = {
        id: `tx_${Math.random().toString(36).substring(2, 7)}`,
        type: 'payout',
        amount: amount,
        date: new Date().toISOString(),
        status: 'PENDING',
        recipient: recipientLabel
      };

      setTransactions(prev => [newTx, ...prev]);
      setBalances(prev => ({
        ...prev,
        available: prev.available - amount,
        pending: prev.pending + amount
      }));
      setWithdrawSuccess(true);
      setWithdrawing(false);

      setTimeout(() => setWithdrawSuccess(false), 5000);
    }, 1800);
  };

  const getMethodIcon = (type: PaymentMethod['type']) => {
    switch (type) {
      case 'card': return <CreditCard className="w-5 h-5 text-indigo-500" />;
      case 'bank': return <Building2 className="w-5 h-5 text-slate-500" />;
      case 'jazzcash':
      case 'easypaisa':
        return <Smartphone className="w-5 h-5 text-emerald-500" />;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16 animate-fade-in">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-heading text-slate-900 flex items-center gap-2">
            <Coins className="h-7 w-7 text-slate-800" />
            Fintech Payout & Wallet Console
          </h1>
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-1.5 leading-relaxed">
            Monitor educational course sales commissions, link local Pakistan channels, and request manual payouts.
          </p>
        </div>
      </div>

      {withdrawSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2.5 animate-bounce">
          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
          <span>Your request to withdraw **${withdrawAmount}** is pending. Funds typically clear within 24-48 business hours.</span>
        </div>
      )}

      {/* Main Double Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Balance Stats & Transactions (7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Fintech Balances Grid */}
          <div className="grid grid-cols-3 gap-4">
            
            {/* Available */}
            <div className="bg-slate-900 text-white rounded-2xl p-4.5 shadow-sm space-y-2 border border-slate-850">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Available Balance</span>
              <div className="text-xl font-black text-white flex items-center">
                <DollarSign className="w-4 h-4 text-emerald-400 shrink-0" />
                {balances.available.toFixed(2)}
              </div>
            </div>

            {/* Pending Clearing */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4.5 shadow-2xs space-y-2">
              <span className="text-[9px] font-black text-slate-455 uppercase tracking-wider block">Pending Clearing</span>
              <div className="text-xl font-black text-slate-900 flex items-center">
                <DollarSign className="w-4 h-4 text-slate-400 shrink-0" />
                {balances.pending.toFixed(2)}
              </div>
            </div>

            {/* Lifetime Payouts */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4.5 shadow-2xs space-y-2">
              <span className="text-[9px] font-black text-slate-455 uppercase tracking-wider block">Lifetime Payouts</span>
              <div className="text-xl font-black text-slate-900 flex items-center">
                <DollarSign className="w-4 h-4 text-slate-400 shrink-0" />
                {balances.withdrawn.toFixed(2)}
              </div>
            </div>

          </div>

          {/* Transaction Ledger list */}
          <PremiumCard>
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-5 flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <History className="w-4.5 h-4.5 text-indigo-500" />
              Wallet Transaction Ledger
            </h3>

            <div className="divide-y divide-slate-100 max-h-[360px] overflow-y-auto pr-1">
              {transactions.map((tx) => (
                <div key={tx.id} className="py-3.5 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl shrink-0 ${
                      tx.type === 'payout' 
                        ? 'bg-rose-50 text-rose-500' 
                        : 'bg-emerald-50 text-emerald-500'
                    }`}>
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{tx.recipient}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {new Date(tx.date).toLocaleDateString()} at {new Date(tx.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} • ID: {tx.id}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`text-xs font-black block ${
                      tx.type === 'payout' ? 'text-slate-800' : 'text-emerald-600'
                    }`}>
                      {tx.type === 'payout' ? '-' : '+'}${tx.amount.toFixed(2)}
                    </span>
                    <span className={`text-[8.5px] font-black uppercase tracking-wider block mt-0.5 ${
                      tx.status === 'COMPLETED' ? 'text-emerald-600' : tx.status === 'PENDING' ? 'text-amber-500' : 'text-rose-500'
                    }`}>
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </PremiumCard>

        </div>

        {/* Right Side: Payout methods registry & Withdraw request (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Quick Withdraw Request Card */}
          <div className="bg-gradient-to-br from-indigo-50/60 to-slate-50 border border-slate-250/70 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="font-heading text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
              <Wallet className="w-4.5 h-4.5 text-indigo-600" />
              Instant Settlement Withdrawal
            </h3>

            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
              Initiate a bank transfer or digital wallet clearance from your available earnings balance.
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-[9.5px] font-black text-slate-455 uppercase tracking-widest block mb-1">Clearance Amount (USD)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <DollarSign className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    max={balances.available}
                    className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-black text-slate-800 outline-none focus:border-slate-800 transition-colors"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={withdrawing || balances.available <= 0}
                onClick={handleWithdrawalRequest}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-xs active:scale-[0.98] flex items-center justify-center gap-1.5"
              >
                {withdrawing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Clearing funds terminal...
                  </>
                ) : (
                  'Request instant payout'
                )}
              </button>
            </div>
          </div>

          {/* Payout Channels Registry */}
          <PremiumCard>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4.5">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">
                Linked Payout Channels
              </h3>
              <button
                onClick={() => setShowAddMethod(!showAddMethod)}
                className="text-[9.5px] font-black text-indigo-650 hover:underline uppercase tracking-wider flex items-center gap-0.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Add channel
              </button>
            </div>

            {/* Add payment method panel */}
            {showAddMethod && (
              <form onSubmit={handleAddPaymentMethod} className="bg-slate-50 p-4 border border-slate-200 rounded-2xl space-y-3.5 mb-4 animate-fade-in">
                <div>
                  <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest block mb-1">Channel Type</label>
                  <select
                    value={newMethodType}
                    onChange={(e: any) => setNewMethodType(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
                  >
                    <option value="card">Debit/Credit Card</option>
                    <option value="jazzcash">JazzCash Wallet (Pakistan Local)</option>
                    <option value="easypaisa">EasyPaisa Wallet (Pakistan Local)</option>
                    <option value="bank">Bank Transfer Routing</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-black text-slate-455 uppercase tracking-widest block mb-1">Account title / details</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Visa ending 1234 or Mobile Account #"
                    value={newMethodTitle}
                    onChange={(e) => setNewMethodTitle(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-black text-slate-455 uppercase tracking-widest block mb-1">Optional description (e.g. Bank name, expiry)</label>
                  <input
                    type="text"
                    placeholder="e.g. HBL Bank Pakistan, Expires 10/29"
                    value={newMethodSubtitle}
                    onChange={(e) => setNewMethodSubtitle(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                  />
                </div>

                <div className="flex gap-2 pt-1.5">
                  <button 
                    type="button" 
                    onClick={() => setShowAddMethod(false)}
                    className="flex-1 py-1.5 border border-slate-200 hover:bg-slate-100 text-slate-650 font-bold text-[10px] rounded-lg text-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-1.5 bg-slate-900 text-white font-bold text-[10px] rounded-lg text-center hover:bg-slate-800 cursor-pointer"
                  >
                    Save channel
                  </button>
                </div>
              </form>
            )}

            {/* List of payout channels */}
            <div className="space-y-3">
              {methods.map((method) => (
                <div key={method.id} className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-white border border-slate-200/50 rounded-xl shrink-0 h-fit shadow-3xs">
                      {getMethodIcon(method.type)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 leading-tight">{method.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-semibold">{method.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {method.isPrimary ? (
                      <Badge variant="emerald">Primary</Badge>
                    ) : (
                      <button 
                        onClick={() => handleSetPrimary(method.id)}
                        className="text-[9px] font-black uppercase text-indigo-650 hover:underline cursor-pointer"
                      >
                        Set Primary
                      </button>
                    )}
                    <button 
                      onClick={() => handleDeleteMethod(method.id)}
                      className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-rose-600 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </PremiumCard>

        </div>

      </div>

    </div>
  );
}
