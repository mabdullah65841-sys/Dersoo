'use client';

import { useState, useEffect } from 'react';
import { paymentsService } from '../../../../modules/payments/services/payments.service';
import { useAuthStore } from '../../../../store/auth';
import { Sparkles, DollarSign, Wallet, ShieldCheck, Check, Info, Award, AlertCircle, ArrowUpRight, TrendingUp, RefreshCw } from 'lucide-react';

export default function TutorBillingPage() {
  const { user } = useAuthStore();
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [activeSubscription, setActiveSubscription] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Checkout simulation modal states
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'FREE' | 'PRO_TUTOR' | 'ENTERPRISE' | null>(null);
  const [isUpgradingPlan, setIsUpgradingPlan] = useState(false);
  const [upgradeSuccess, setUpgradeSuccess] = useState(false);

  useEffect(() => {
    fetchTutorData();
  }, []);

  const fetchTutorData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [data, invoicesList] = await Promise.all([
        paymentsService.getTutorAnalytics().catch(() => null),
        paymentsService.getInvoices().catch(() => []),
      ]);

      setAnalytics(data);

      // Extract tutor's current subscription from invoices/transactions
      const active = invoicesList.find(
        (inv: any) => inv.transaction?.type === 'SUBSCRIPTION' && inv.transaction?.status === 'COMPLETED'
      );
      setActiveSubscription(active ? active.transaction : { planType: 'FREE' });
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve tutor analytics.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenUpgrade = (plan: 'FREE' | 'PRO_TUTOR' | 'ENTERPRISE') => {
    setSelectedPlan(plan);
    setUpgradeSuccess(false);
    setShowPlanModal(true);
  };

  const handleSimulateUpgrade = async () => {
    if (!selectedPlan) return;
    setIsUpgradingPlan(true);
    try {
      // 1. Create checkout subscription
      const checkout = await paymentsService.checkoutSubscription(selectedPlan);

      // 2. If it requires confirmation, confirm mock stripe intent
      if (selectedPlan !== 'FREE') {
        const stripePI = `pi_${Math.random().toString(36).substring(2, 15)}`;
        await paymentsService.confirmPayment(stripePI);
      }

      setUpgradeSuccess(true);
      fetchTutorData();
    } catch (err: any) {
      setError(err.message || 'Subscription simulation failed.');
    } finally {
      setIsUpgradingPlan(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-[#0E1B2C] to-indigo-950 rounded-3xl p-8 text-white shadow-md relative overflow-hidden border border-indigo-900/50">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2 text-secondary text-sm font-bold tracking-wider uppercase">
            <TrendingUp className="h-4 w-4 text-secondary" />
            TUTOR MONETIZATION GATEWAY
          </div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">Revenue Analytics & Earnings</h1>
          <p className="text-white/80 max-w-xl text-sm font-medium">
            Monitor real-time course payout histories, platform commission distributions (10-20%), subscription plans, and Stripe balance transfers.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-secondary"></div>
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 border border-red-100">
          <AlertCircle className="h-5 w-5" />
          <span className="text-sm font-semibold">{error}</span>
        </div>
      ) : (
        <>
          {/* Revenue Analytics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Total Revenue */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-indigo-50/70 text-indigo-605 rounded-2xl">
                <DollarSign className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Gross Income</div>
                <div className="text-xl font-extrabold text-slate-800">
                  ${Number(analytics?.summary?.totalRevenue ?? 0).toFixed(2)}
                </div>
              </div>
            </div>

            {/* Platform Commissions */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-red-50/75 text-red-600 rounded-2xl">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Platform Fee (15%)</div>
                <div className="text-xl font-extrabold text-slate-800">
                  -${Number(analytics?.summary?.totalCommissions ?? 0).toFixed(2)}
                </div>
              </div>
            </div>

            {/* Net Earnings */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-emerald-50/70 text-secondary rounded-2xl">
                <Wallet className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Net Earnings</div>
                <div className="text-xl font-extrabold text-secondary">
                  ${Number(analytics?.summary?.netEarnings ?? 0).toFixed(2)}
                </div>
              </div>
            </div>

            {/* Session Count */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-amber-50/70 text-amber-600 rounded-2xl">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Tutoring Sessions</div>
                <div className="text-xl font-extrabold text-slate-800">
                  {analytics?.summary?.totalBookings ?? 0} confirmed
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Chart: Month Breakdown */}
            <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-heading text-base font-bold text-slate-800">Monthly Earnings Analytics</h3>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">USD Earnings (Net)</span>
              </div>

              {/* Custom Beautiful SVG Bar Chart */}
              <div className="relative h-60 w-full flex items-end justify-between px-6 pt-4 border-b border-slate-100">
                {analytics?.monthlyRevenue?.map((item: any, idx: number) => {
                  const maxVal = Math.max(...analytics.monthlyRevenue.map((r: any) => r.revenue), 100);
                  const percentage = Math.max(10, (item.revenue / maxVal) * 100);
                  return (
                    <div key={idx} className="flex flex-col items-center gap-3 w-12 group relative">
                      {/* Tooltip */}
                      <div className="absolute -top-8 bg-slate-900 text-white font-bold text-[10px] px-2 py-0.5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-sm">
                        ${item.revenue.toFixed(2)}
                      </div>
                      {/* Interactive Bar */}
                      <div
                        style={{ height: `${percentage}%` }}
                        className="w-full bg-gradient-to-t from-secondary to-indigo-500 group-hover:to-indigo-400 rounded-t-xl transition-all cursor-pointer shadow-xs"
                      ></div>
                      <span className="text-xs font-bold text-slate-500">{item.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Subscription Packages */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-6">
              <h3 className="font-heading text-base font-bold text-slate-805 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-500" />
                Subscription Tiers
              </h3>
              
              <div className="space-y-4">
                {/* Pro Tutor Tier */}
                <div className={`p-4 border rounded-2xl space-y-3 transition-all ${
                  activeSubscription?.planType === 'PRO_TUTOR'
                    ? 'border-secondary bg-secondary-container/5'
                    : 'border-slate-200'
                }`}>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-slate-700">Pro Tutor Plan</span>
                    <span className="text-xs font-extrabold text-secondary">$29.99/mo</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Unlocks advanced search optimization, pro badges, priority student listings, and detailed metrics.
                  </p>
                  
                  {activeSubscription?.planType === 'PRO_TUTOR' ? (
                    <span className="w-full py-1.5 bg-emerald-50 border border-emerald-200 text-secondary font-bold text-xs rounded-xl flex items-center justify-center gap-1">
                      <Check className="h-3.5 w-3.5" /> CURRENT ACTIVE PLAN
                    </span>
                  ) : (
                    <button
                      onClick={() => handleOpenUpgrade('PRO_TUTOR')}
                      className="w-full py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-xs rounded-2xl cursor-pointer transition-all shadow-xs active:scale-97"
                    >
                      Upgrade to Pro Tutor
                    </button>
                  )}
                </div>

                {/* Free Tier */}
                <div className={`p-4 border rounded-2xl space-y-3 transition-all ${
                  activeSubscription?.planType === 'FREE' || !activeSubscription?.planType
                    ? 'border-secondary bg-secondary-container/5'
                    : 'border-slate-200'
                }`}>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-slate-700">Basic Free Plan</span>
                    <span className="text-xs font-extrabold text-slate-400">Free</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Standard profile publishing with standard platform commissions and basic student outreach.
                  </p>
                  
                  {(activeSubscription?.planType === 'FREE' || !activeSubscription?.planType) && (
                    <span className="w-full py-1.5 bg-slate-100 text-slate-500 font-bold text-xs rounded-xl flex items-center justify-center gap-1 border border-slate-200/50">
                      <Check className="h-3.5 w-3.5" /> ACTIVE PLAN
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Transfer & Payout Logs */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs">
            <h3 className="font-heading text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Wallet className="h-5 w-5 text-secondary" />
              Tutor Payout History (Stripe Direct transfers)
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                    <th className="py-3 px-4">Payout ID</th>
                    <th className="py-3 px-4">Gross Revenue</th>
                    <th className="py-3 px-4">Platform Fee (15%)</th>
                    <th className="py-3 px-4">Net Transfer</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {!analytics?.payouts || analytics.payouts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-xs font-medium text-slate-400">
                        No payouts completed yet. Generate sales to trigger automatic direct payouts!
                      </td>
                    </tr>
                  ) : (
                    analytics.payouts.map((p: any) => (
                      <tr key={p.id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="py-3 px-4 font-mono text-xs text-slate-500 truncate max-w-[120px]" title={p.id}>
                          {p.id}
                        </td>
                        <td className="py-3 px-4 text-slate-700 font-medium">
                          ${p.amount.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-red-500 font-semibold">
                          -${p.commission.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 font-extrabold text-secondary">
                          ${p.netAmount.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-400">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-0.5 font-bold text-[10px] rounded-full border bg-emerald-50 border-emerald-100 text-secondary">
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Subscription Checkout Modal */}
      {showPlanModal && selectedPlan && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200/80 shadow-2xl p-6 relative animate-zoom-in space-y-6">
            <button
              onClick={() => setShowPlanModal(false)}
              className="absolute right-4 top-4 p-1 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
            >
              &times;
            </button>

            {!upgradeSuccess ? (
              <>
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-secondary uppercase tracking-widest flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> Stripe Billing Terminal
                  </div>
                  <h3 className="font-heading text-lg font-bold text-slate-800">Fulfill Plan Upgrade</h3>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/50 rounded-2xl space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-semibold">Subscription Plan:</span>
                    <span className="font-bold text-slate-700">{selectedPlan} Plan</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-semibold">Billing Frequency:</span>
                    <span className="font-bold text-slate-700">Monthly Billing</span>
                  </div>
                  <div className="border-t border-slate-200/60 pt-2 flex justify-between items-center text-secondary">
                    <span className="font-extrabold text-base">Total Charge:</span>
                    <span className="font-extrabold text-base">
                      {selectedPlan === 'PRO_TUTOR' ? '$29.99' : selectedPlan === 'ENTERPRISE' ? '$299.99' : '$0.00'}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowPlanModal(false)}
                    className="flex-1 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-650 text-sm font-semibold rounded-xl cursor-pointer transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSimulateUpgrade}
                    disabled={isUpgradingPlan}
                    className="flex-1 px-4 py-2 bg-secondary hover:bg-secondary-fixed text-on-secondary text-sm font-bold rounded-2xl cursor-pointer transition-all shadow-xs flex justify-center items-center gap-2"
                  >
                    {isUpgradingPlan ? (
                      <>
                        <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white"></div>
                        Upgrading...
                      </>
                    ) : (
                      'Simulate Stripe Pay'
                    )}
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center space-y-4 py-4">
                <div className="mx-auto w-12 h-12 bg-emerald-50 border border-emerald-150 text-secondary rounded-full flex items-center justify-center">
                  <Check className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-heading text-lg font-bold text-slate-805">Upgrade Completed Successfully!</h4>
                  <p className="text-xs text-slate-500 font-semibold">
                    You are now subscribed to the **{selectedPlan} Plan**! Welcome to the premium teaching ecosystem!
                  </p>
                </div>

                <button
                  onClick={() => setShowPlanModal(false)}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 text-white text-sm font-bold rounded-2xl cursor-pointer transition-all shadow-xs"
                >
                  Return to Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
