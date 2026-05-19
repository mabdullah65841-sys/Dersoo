'use client';

import { useState, useEffect } from 'react';
import { paymentsService } from '../../../../modules/payments/services/payments.service';
import { coursesService } from '../../../../modules/courses/services/courses.service';
import { CreditCard, Receipt, Calendar, ArrowUpRight, Check, AlertCircle, FileText, Download, Sparkles, User, ShieldCheck, BookOpen } from 'lucide-react';

export default function StudentBillingPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'billing' | 'transactions'>('billing');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Simulated modal states
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<any | null>(null);
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'form' | 'success' | 'error'>('form');
  const [checkoutData, setCheckoutData] = useState<any | null>(null);

  useEffect(() => {
    fetchBillingData();
  }, []);

  const fetchBillingData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [txs, invs, allCourses] = await Promise.all([
        paymentsService.getTransactions().catch(() => []),
        paymentsService.getInvoices().catch(() => []),
        coursesService.getCourses().catch(() => []),
      ]);

      setTransactions(txs);
      setInvoices(invs);
      
      // Support double-wrapped lists safely (handles NestJS Interceptor double wrapping on manual controller wrappers)
      const courseList = Array.isArray(allCourses)
        ? allCourses
        : (allCourses && Array.isArray((allCourses as any).data)
          ? (allCourses as any).data
          : []);
      
      setCourses(courseList);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch billing data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCheckout = (course: any) => {
    setSelectedCourse(course);
    setCheckoutStep('form');
    setShowCheckoutModal(true);
  };

  const handleSimulatePayment = async () => {
    if (!selectedCourse) return;
    setIsProcessingCheckout(true);
    try {
      // 1. Create Checkout Payment Intent
      const intent = await paymentsService.checkoutCourse(selectedCourse.id);
      
      // 2. Confirm Payment Simulation
      await paymentsService.confirmPayment(intent.stripePaymentIntentId);

      setCheckoutData(intent);
      setCheckoutStep('success');
      
      // Re-fetch transactions & invoices
      fetchBillingData();
    } catch (err: any) {
      setError(err.message || 'Payment simulation failed.');
      setCheckoutStep('error');
    } finally {
      setIsProcessingCheckout(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-primary to-indigo-900 rounded-brand p-8 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2 text-brand-secondary text-sm font-bold tracking-wider uppercase">
            <Sparkles className="h-4 w-4 animate-pulse" />
            Wallet & Invoicing
          </div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">Student Billing Dashboard</h1>
          <p className="text-white/80 max-w-xl text-sm font-medium">
            Manage your digital course receipts, session payments, active transaction logs, and verified invoices in one centralized SaaS panel.
          </p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => setActiveTab('billing')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'billing'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-slate-500 hover:text-brand-primary'
          }`}
        >
          Active Subscriptions & Invoices
        </button>
        <button
          onClick={() => setActiveTab('transactions')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'transactions'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-slate-500 hover:text-brand-primary'
          }`}
        >
          Transaction History ({transactions.length})
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-primary"></div>
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 text-red-600 rounded-brand flex items-center gap-3 border border-red-100">
          <AlertCircle className="h-5 w-5" />
          <span className="text-sm font-semibold">{error}</span>
        </div>
      ) : (
        <>
          {activeTab === 'billing' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Subscriptions & Purchases */}
              <div className="lg:col-span-2 space-y-6">
                {/* Active Plan Card */}
                <div className="bg-white border border-slate-200/80 rounded-brand p-6 shadow-xs space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="font-heading text-lg font-bold text-brand-primary flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-indigo-500" />
                      Active Student Tier
                    </h2>
                    <span className="px-2.5 py-1 bg-green-50 text-green-700 font-bold text-[10px] rounded-full border border-green-200">
                      ACTIVE BILLING
                    </span>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-200/50 rounded-brand flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-slate-700">DERSOO General Learner Plan</div>
                      <div className="text-xs text-slate-400">Pay-as-you-go marketplace billing</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-brand-primary">$0.00</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase">FREE SYSTEM LEVEL</div>
                    </div>
                  </div>
                </div>

                {/* Course Purchase Options (Marketplace Simulation) */}
                <div className="bg-white border border-slate-200/80 rounded-brand p-6 shadow-xs space-y-4">
                  <h3 className="font-heading text-base font-bold text-brand-primary">
                    Simulate a Purchase (Stripe Integration Flow)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Select a recorded course to simulate Stripe payment, instant platform commission calculations, invoice generations, and student course enrollments.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {courses.length === 0 ? (
                      <div className="text-center text-xs text-slate-400 py-6 border border-dashed rounded-brand">
                        No courses available to checkout.
                      </div>
                    ) : (
                      courses.map((course) => (
                        <div
                          key={course.id}
                          className="border border-slate-200/80 rounded-brand p-4 space-y-3 hover:shadow-sm transition-all"
                        >
                          <div className="text-sm font-bold text-slate-700 line-clamp-1">{course.title}</div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-extrabold text-brand-primary">
                              ${Number(course.price).toFixed(2)}
                            </span>
                            <button
                              onClick={() => handleOpenCheckout(course)}
                              className="px-3 py-1.5 bg-brand-primary text-white text-xs font-bold rounded-brand cursor-pointer hover:bg-brand-primary/95 transition-all shadow-xs"
                            >
                              Checkout Course
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Invoices */}
              <div className="space-y-6">
                <div className="bg-white border border-slate-200/80 rounded-brand p-6 shadow-xs space-y-4">
                  <h3 className="font-heading text-lg font-bold text-brand-primary flex items-center gap-2">
                    <Receipt className="h-5 w-5 text-emerald-500" />
                    Verified Invoices ({invoices.length})
                  </h3>
                  
                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                    {invoices.length === 0 ? (
                      <div className="text-center py-8 text-xs font-medium text-slate-400 border border-dashed rounded-brand">
                        No invoices generated yet.
                      </div>
                    ) : (
                      invoices.map((inv) => (
                        <div
                          key={inv.id}
                          className="p-3 border border-slate-200/60 hover:border-slate-300 rounded-brand space-y-2 bg-slate-50/50 hover:bg-slate-50 transition-all flex justify-between items-center"
                        >
                          <div>
                            <div className="text-xs font-bold text-slate-700 flex items-center gap-1">
                              <FileText className="h-3.5 w-3.5 text-slate-400" />
                              {inv.invoiceNumber}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {new Date(inv.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                          <a
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              alert(`Downloading: ${inv.invoiceNumber}\nAmount paid: $${inv.transaction?.amount ?? '0.00'}\nTransaction ID: ${inv.transactionId}`);
                            }}
                            className="p-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-brand text-brand-primary hover:text-brand-primary/90 transition-all shadow-2xs"
                            title="Download PDF"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="bg-white border border-slate-200/80 rounded-brand p-6 shadow-xs">
              <h2 className="font-heading text-lg font-bold text-brand-primary mb-4">Past Transactions</h2>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                      <th className="py-3 px-4">Transaction ID</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {transactions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-xs font-medium text-slate-400">
                          No transactions found on this account.
                        </td>
                      </tr>
                    ) : (
                      transactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-3 px-4 font-mono text-xs text-slate-500 truncate max-w-[120px]" title={tx.id}>
                            {tx.id}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-700">
                            {tx.type === 'COURSE_PURCHASE' ? (
                              <span className="flex items-center gap-1.5">
                                <BookOpen className="h-3.5 w-3.5 text-blue-500" />
                                Course Purchase
                              </span>
                            ) : tx.type === 'TUTOR_SESSION' ? (
                              <span className="flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                                Tutoring Session
                              </span>
                            ) : (
                              <span className="flex items-center gap-1.5">
                                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                                Subscription Tier
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-bold text-brand-primary">
                            ${Number(tx.amount).toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-400">
                            {new Date(tx.createdAt).toLocaleString()}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 font-bold text-[10px] rounded-full border ${
                                tx.status === 'COMPLETED'
                                  ? 'bg-green-50 border-green-200 text-green-700'
                                  : tx.status === 'PENDING'
                                  ? 'bg-amber-50 border-amber-200 text-amber-700'
                                  : 'bg-red-50 border-red-200 text-red-700'
                              }`}
                            >
                              {tx.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Premium Stripe Simulator Checkout Modal */}
      {showCheckoutModal && selectedCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-brand border border-slate-200/80 shadow-2xl p-6 relative animate-zoom-in space-y-6">
            <button
              onClick={() => setShowCheckoutModal(false)}
              className="absolute right-4 top-4 p-1 text-slate-400 hover:text-slate-600 rounded-brand hover:bg-slate-100 transition-all cursor-pointer"
            >
              &times;
            </button>

            {checkoutStep === 'form' && (
              <>
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> Stripe Checkout Terminal
                  </div>
                  <h3 className="font-heading text-lg font-bold text-brand-primary">Review & Confirm Purchase</h3>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/50 rounded-brand space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-semibold">Course Title:</span>
                    <span className="font-bold text-slate-700 max-w-[200px] truncate">{selectedCourse.title}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-semibold">Base Price:</span>
                    <span className="font-bold text-slate-700">${Number(selectedCourse.price).toFixed(2)}</span>
                  </div>
                  <div className="border-t border-slate-200/60 pt-2 flex justify-between items-center text-brand-primary">
                    <span className="font-extrabold text-base">Total Charge:</span>
                    <span className="font-extrabold text-base">${Number(selectedCourse.price).toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                    Simulate Payment Method
                  </label>
                  <div className="p-3 border border-slate-200 rounded-brand flex items-center justify-between text-sm text-slate-600 bg-slate-50/30">
                    <div className="flex items-center gap-2 font-semibold">
                      <CreditCard className="h-4 w-4 text-brand-primary" />
                      Stripe Mock Visa (•••• 4242)
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600">PRE-APPROVED</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowCheckoutModal(false)}
                    className="flex-1 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 text-sm font-semibold rounded-brand cursor-pointer transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSimulatePayment}
                    disabled={isProcessingCheckout}
                    className="flex-1 px-4 py-2 bg-brand-primary hover:bg-brand-primary/95 text-white text-sm font-bold rounded-brand cursor-pointer transition-all shadow-xs flex justify-center items-center gap-2"
                  >
                    {isProcessingCheckout ? (
                      <>
                        <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white"></div>
                        Securing Funds...
                      </>
                    ) : (
                      'Simulate Stripe Pay'
                    )}
                  </button>
                </div>
              </>
            )}

            {checkoutStep === 'success' && (
              <div className="text-center space-y-4 py-4">
                <div className="mx-auto w-12 h-12 bg-green-50 border border-green-200 text-green-600 rounded-full flex items-center justify-center">
                  <Check className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-heading text-lg font-bold text-brand-primary">Payment Captured Successfully!</h4>
                  <p className="text-xs text-slate-500">
                    Your course is unlocked. A verified invoice ({invoices[0]?.invoiceNumber || 'INV-2026-XXXX'}) has been sent to your drawer list.
                  </p>
                </div>

                <button
                  onClick={() => setShowCheckoutModal(false)}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-brand cursor-pointer transition-all shadow-xs"
                >
                  Close & Open Learning Console
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
