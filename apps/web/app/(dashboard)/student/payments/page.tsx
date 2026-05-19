'use client';

import { useState, useEffect } from 'react';
import { 
  CreditCard, 
  DollarSign, 
  Plus, 
  Trash2, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar, 
  Download, 
  Sparkles,
  Loader2,
  AlertCircle,
  FileCheck,
  TrendingUp,
  Award
} from 'lucide-react';
import { paymentsService } from '../../../../modules/payments/services/payments.service';
import PremiumCard from '../../../../components/ui/PremiumCard';

interface PaymentMethod {
  id: string;
  type: 'card' | 'jazzcash' | 'easypaisa' | 'bank';
  name: string;
  details: string;
  isDefault: boolean;
}

interface MockTransaction {
  id: string;
  courseTitle: string;
  tutorName: string;
  amount: number;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  date: string;
  paymentMethod: string;
}

interface MockInvoice {
  id: string;
  invoiceNumber: string;
  amount: number;
  date: string;
  dueDate: string;
  status: 'PAID' | 'UNPAID';
}

export default function StudentPaymentsPage() {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Active membership state
  const [membershipTier, setMembershipTier] = useState<'FREE' | 'PRO_STUDENT'>('FREE');

  // Interactive Payment Methods
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    { id: '1', type: 'card', name: 'Habib Bank Visa Debit', details: '•••• •••• •••• 8840', isDefault: true },
    { id: '2', type: 'easypaisa', name: 'EasyPaisa Wallet', details: '+92 300 1234567', isDefault: false },
    { id: '3', type: 'jazzcash', name: 'JazzCash Wallet', details: '+92 321 9876543', isDefault: false }
  ]);

  // Modals for adding method
  const [addMethodModal, setAddMethodModal] = useState(false);
  const [newMethodType, setNewMethodType] = useState<'card' | 'jazzcash' | 'easypaisa' | 'bank'>('card');
  const [newMethodName, setNewMethodName] = useState('');
  const [newMethodDetails, setNewMethodDetails] = useState('');

  // Transactions & Invoices states (either loaded from backend or mock fallback)
  const [transactions, setTransactions] = useState<MockTransaction[]>([]);
  const [invoices, setInvoices] = useState<MockInvoice[]>([]);

  useEffect(() => {
    loadBillingData();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadBillingData = async () => {
    setLoading(true);
    try {
      // Attempt backend fetches
      const [txData, invData] = await Promise.all([
        paymentsService.getTransactions().catch(() => null),
        paymentsService.getInvoices().catch(() => null)
      ]);

      if (txData && txData.length > 0) {
        setTransactions(txData);
      } else {
        // Fallback to high-quality mockup list
        setTransactions([
          { id: 'tx-001', courseTitle: 'NestJS Enterprise Microservices', tutorName: 'Sarah Johnson', amount: 49.00, status: 'COMPLETED', date: 'May 14, 2026', paymentMethod: 'HBL Visa Card' },
          { id: 'tx-002', courseTitle: 'UI/UX Glassmorphism Core Guide', tutorName: 'Ali Hassan', amount: 15.00, status: 'COMPLETED', date: 'May 10, 2026', paymentMethod: 'EasyPaisa' },
          { id: 'tx-003', courseTitle: 'Advanced Database Design', tutorName: 'Sarah Johnson', amount: 30.00, status: 'PENDING', date: 'May 08, 2026', paymentMethod: 'JazzCash' }
        ]);
      }

      if (invData && invData.length > 0) {
        setInvoices(invData);
      } else {
        // Fallback to mockup invoices
        setInvoices([
          { id: 'inv-001', invoiceNumber: 'INV-2026-008', amount: 49.00, date: 'May 14, 2026', dueDate: 'May 28, 2026', status: 'PAID' },
          { id: 'inv-002', invoiceNumber: 'INV-2026-007', amount: 15.00, date: 'May 10, 2026', dueDate: 'May 24, 2026', status: 'PAID' },
          { id: 'inv-003', invoiceNumber: 'INV-2026-006', amount: 30.00, date: 'May 08, 2026', dueDate: 'May 22, 2026', status: 'UNPAID' }
        ]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPaymentMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMethodName.trim() && newMethodDetails.trim()) {
      const newMethod: PaymentMethod = {
        id: Date.now().toString(),
        type: newMethodType,
        name: newMethodName.trim(),
        details: newMethodDetails.trim(),
        isDefault: paymentMethods.length === 0
      };
      setPaymentMethods([...paymentMethods, newMethod]);
      showToast(`${newMethod.name} added to your account!`);
      setAddMethodModal(false);
      setNewMethodName('');
      setNewMethodDetails('');
    }
  };

  const handleDeleteMethod = (id: string) => {
    const methodToDelete = paymentMethods.find(p => p.id === id);
    setPaymentMethods(paymentMethods.filter(p => p.id !== id));
    if (methodToDelete) {
      showToast(`Removed payment method: ${methodToDelete.name}`);
    }
  };

  const handleUpgradeTier = () => {
    setMembershipTier('PRO_STUDENT');
    showToast('Success! You are now subscribed to DERSOO Pro Student Tier!');
    
    // Append to transactions and invoices
    const newTx: MockTransaction = {
      id: `tx-upgrade-${Date.now()}`,
      courseTitle: 'DERSOO Pro Student Membership',
      tutorName: 'Platform Upgrade',
      amount: 19.99,
      status: 'COMPLETED',
      date: 'Today',
      paymentMethod: 'Habib Bank Visa'
    };
    setTransactions([newTx, ...transactions]);

    const newInv: MockInvoice = {
      id: `inv-upgrade-${Date.now()}`,
      invoiceNumber: `INV-2026-${Math.floor(Math.random() * 900) + 100}`,
      amount: 19.99,
      date: 'Today',
      dueDate: 'June 19, 2026',
      status: 'PAID'
    };
    setInvoices([newInv, ...invoices]);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      
      {/* Toast popup */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-55 bg-slate-900 border border-slate-800 text-white text-xs px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold">{toast}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-slate-200/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 font-heading flex items-center gap-2">
            <CreditCard className="h-8 w-8 text-secondary" />
            Billing & Payout Desk
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-1">
            Manage your cards, EasyPaisa links, invoices, subscriptions, and download certified study invoices.
          </p>
        </div>

        {/* Action: Add Payment Method button */}
        <button
          onClick={() => setAddMethodModal(true)}
          className="px-5 py-2.5 bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-xs rounded-2xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer border border-transparent active:scale-97"
        >
          <Plus className="w-4 h-4" />
          Add Payment Method
        </button>
      </div>

      {/* Top Banner: Membership Upgrade and Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* membership state */}
        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-950 via-[#0B1424] to-slate-950 border border-indigo-900 text-white rounded-3xl p-6 relative overflow-hidden shadow-lg flex flex-col justify-between min-h-[220px]">
          <div className="space-y-2 relative z-10">
            <span className="inline-flex bg-secondary/15 border border-secondary/30 text-secondary font-bold text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-lg">
              MEMBERSHIP STATE
            </span>
            
            <div className="flex items-center gap-2 mt-2">
              <h2 className="text-2xl font-black font-heading tracking-tight">
                {membershipTier === 'FREE' ? 'DERSOO Standard Plan' : 'DERSOO Pro Student Tier'}
              </h2>
              <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed font-semibold max-w-lg">
              {membershipTier === 'FREE' 
                ? 'Upgrade your student account to access subject-specific practice quizzes, real-time code execution with the AI Tutor, and premium note summaries.'
                : 'Congratulations! You have enabled premium intelligence modules. You now enjoy unlimited AI summaries and zero platform commission fees on mentorship courses.'}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 mt-6 pt-4 border-t border-indigo-900/60 relative z-10">
            <div className="flex gap-4">
              <div>
                <span className="text-[9px] text-slate-500 font-black block uppercase tracking-wider">MONTHLY FEE</span>
                <span className="text-xs font-black text-slate-100">{membershipTier === 'FREE' ? '$0.00' : '$19.99'}</span>
              </div>
              <div className="w-px bg-indigo-900/50" />
              <div>
                <span className="text-[9px] text-slate-500 font-black block uppercase tracking-wider">RENEWAL TIMELINE</span>
                <span className="text-xs font-black text-slate-100">{membershipTier === 'FREE' ? 'N/A' : 'June 19, 2026'}</span>
              </div>
            </div>

            {membershipTier === 'FREE' && (
              <button
                onClick={handleUpgradeTier}
                className="px-5 py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary font-black text-xs rounded-2xl shadow-md transition-all cursor-pointer border border-transparent shrink-0 active:scale-97"
              >
                Upgrade to Pro Student
              </button>
            )}
          </div>

          {/* Abstract background graphics */}
          <div className="absolute right-[-40px] top-[-40px] w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Pakistan-friendly payment methods preview */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-805 uppercase tracking-widest flex items-center gap-1.5">
            <Award className="w-4 h-4 text-secondary" />
            Pakistan Local Channels Supported
          </h3>
          <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">
            DERSOO facilitates Pakistan-based educational transfers. Connect your regional wallets directly.
          </p>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between p-3.5 bg-orange-50 border border-orange-100/50 rounded-2xl">
              <span className="text-xs font-bold text-orange-955">JazzCash Pay</span>
              <span className="text-[9px] font-black bg-orange-100 text-orange-800 px-2 py-0.5 rounded uppercase tracking-wider">ACTIVE</span>
            </div>
            <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-100/50 rounded-2xl">
              <span className="text-xs font-bold text-secondary">EasyPaisa Gateway</span>
              <span className="text-[9px] font-black bg-emerald-100 text-secondary px-2 py-0.5 rounded uppercase tracking-wider">ACTIVE</span>
            </div>
          </div>
        </div>
      </div>
            {/* Payment Methods and Transactions Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Payment Methods Column */}
        <div className="space-y-6">
          <PremiumCard>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
                <CreditCard className="w-4.5 h-4.5 text-slate-700" />
                Linked Instruments
              </h3>
            </div>

            <div className="space-y-3 pt-3">
              {paymentMethods.map((method) => (
                <div 
                  key={method.id} 
                  className={`p-4 border rounded-2xl transition-all relative flex flex-col justify-between min-h-[100px] ${
                    method.isDefault 
                      ? 'border-secondary bg-secondary-container/5' 
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-black text-slate-900">{method.name}</h4>
                      <p className="text-[11px] font-mono text-slate-500 mt-1 font-bold">{method.details}</p>
                    </div>

                    <button 
                      onClick={() => handleDeleteMethod(method.id)}
                      className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
                      title="Remove method"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100/50">
                    <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider">
                      {method.type.toUpperCase()} PAYMENT
                    </span>
                    {method.isDefault && (
                      <span className="text-[9px] font-black text-secondary bg-emerald-50 px-1.5 py-0.5 rounded">
                        PRIMARY
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </PremiumCard>
        </div>

        {/* Transactions list */}
        <div className="lg:col-span-2 space-y-6">
          <PremiumCard>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-slate-700" />
                Ledger Logs & Transaction history
              </h3>
              <button 
                onClick={loadBillingData}
                className="text-[10px] font-black text-secondary hover:underline uppercase tracking-wider cursor-pointer"
              >
                Reload Logs
              </button>
            </div>

            <div className="divide-y divide-slate-100 pt-1">
              {loading ? (
                <div className="py-12 flex justify-center items-center">
                  <Loader2 className="w-6 h-6 animate-spin text-secondary" />
                </div>
              ) : transactions.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 font-bold uppercase tracking-widest">
                  No payment operations logged.
                </div>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-xl shrink-0 ${
                        tx.status === 'COMPLETED' ? 'bg-emerald-50 text-secondary' : 'bg-amber-50/80 text-amber-600'
                      }`}>
                        {tx.status === 'COMPLETED' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-900">{tx.courseTitle}</h4>
                        <p className="text-[10.5px] text-slate-500 mt-0.5 font-semibold">Tutor: {tx.tutorName} • via {tx.paymentMethod}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-black text-slate-900">${tx.amount.toFixed(2)}</span>
                      <span className={`block text-[9px] font-extrabold uppercase mt-1 tracking-wider ${
                        tx.status === 'COMPLETED' ? 'text-secondary' : 'text-amber-650'
                      }`}>
                        {tx.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </PremiumCard>

          {/* Invoices list */}
          <PremiumCard>
            <h3 className="text-base font-bold font-heading text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <FileCheck className="w-4.5 h-4.5 text-slate-700" />
              Verified Invoices
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse mt-3 text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <th className="pb-3 font-bold">Invoice Code</th>
                    <th className="pb-3 font-bold">Release Date</th>
                    <th className="pb-3 font-bold">Due Date</th>
                    <th className="pb-3 font-bold">Total Fee</th>
                    <th className="pb-3 font-bold">Payment Status</th>
                    <th className="pb-3 text-right font-bold">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="py-3 font-mono font-bold text-secondary">{inv.invoiceNumber}</td>
                      <td className="py-3 font-semibold text-slate-600">{inv.date}</td>
                      <td className="py-3 font-semibold text-slate-600">{inv.dueDate}</td>
                      <td className="py-3 font-black text-slate-900">${inv.amount.toFixed(2)}</td>
                      <td className="py-3">
                        <span className={`inline-block text-[9.5px] font-bold px-2 py-0.5 rounded border ${
                          inv.status === 'PAID' ? 'bg-emerald-50 border-emerald-100 text-secondary' : 'bg-red-50 border-red-100 text-red-700'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => showToast(`Downloading Invoice ${inv.invoiceNumber} PDF...`)}
                          className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-xl transition-all inline-flex cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PremiumCard>
        </div>

      </div>

      {/* Add Payment Method Modal */}
      {addMethodModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 shadow-2xl overflow-hidden relative animate-zoom-in">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-secondary" />
                <h3 className="font-heading text-sm font-bold text-slate-950 uppercase tracking-wide">Register Payment Method</h3>
              </div>
              <button 
                onClick={() => setAddMethodModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddPaymentMethod} className="p-6 space-y-4">
              <div>
                <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block mb-1">Method Type</label>
                <select
                  value={newMethodType}
                  onChange={(e) => setNewMethodType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-750 focus:outline-none focus:border-slate-800"
                >
                  <option value="card">Debit/Credit Card (Visa/Mastercard)</option>
                  <option value="easypaisa">EasyPaisa Mobile Wallet</option>
                  <option value="jazzcash">JazzCash Mobile Wallet</option>
                  <option value="bank">Direct Bank Account Link</option>
                </select>
              </div>

              <div>
                <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block mb-1">Instrument Provider / Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Standard Chartered, EasyPaisa Personal"
                  value={newMethodName}
                  onChange={(e) => setNewMethodName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-850 focus:outline-none focus:border-slate-800"
                />
              </div>

              <div>
                <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block mb-1">Wallet Number / Card Coordinates</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. +92 300 1234567 or •••• •••• •••• 1234"
                  value={newMethodDetails}
                  onChange={(e) => setNewMethodDetails(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-850 focus:outline-none focus:border-slate-800"
                />
              </div>

              <div className="border-t border-slate-100 pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setAddMethodModal(false)}
                  className="flex-1 py-2 border border-slate-200 text-slate-650 hover:bg-slate-50 text-xs rounded-xl font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-xs rounded-2xl transition-all cursor-pointer active:scale-97"
                >
                  Link Instrument
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// Simple placeholder X component since layout has raw X icon import
function X({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
