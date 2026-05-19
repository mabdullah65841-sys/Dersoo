'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { coursesService } from '../../../../../../modules/courses/services/courses.service';
import { Award, CheckCircle, Printer, ArrowLeft, Loader2, Calendar, UserCheck, ShieldCheck } from 'lucide-react';

export default function CertificateVerificationPage() {
  const params = useParams();
  const router = useRouter();
  const credentialId = params.credentialId as string;

  const [verification, setVerification] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCertificate();
  }, [credentialId]);

  const loadCertificate = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await coursesService.verifyCertificate(credentialId);
      setVerification(data);
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Credential ID not registered in DERSOO ledger.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-brand-secondary" />
        <p className="text-slate-500 text-sm font-semibold">Verifying secure signature on ledger...</p>
      </div>
    );
  }

  if (error || !verification) {
    return (
      <div className="max-w-md mx-auto mt-12 p-8 bg-white border border-slate-200 rounded-brand text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto">
          <Award className="w-6 h-6 animate-bounce" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800">Verification Failure</h3>
          <p className="text-xs text-slate-400 mt-1">
            The credential ID <span className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">{credentialId}</span> could not be validated.
          </p>
        </div>
        <button
          onClick={() => router.push('/student')}
          className="w-full py-2 bg-brand-primary text-white text-xs font-bold rounded-brand"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto print:p-0 print:space-y-0">
      {/* Header buttons (hidden in print) */}
      <div className="flex items-center justify-between print:hidden">
        <button
          onClick={() => router.push('/student')}
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Dashboard
        </button>

        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-brand shadow-xs transition-colors"
        >
          <Printer className="w-4 h-4" />
          Print / Download PDF
        </button>
      </div>

      {/* Main certificate visual layout */}
      <div className="bg-white border-8 border-slate-900 rounded-brand shadow-2xl overflow-hidden p-12 relative flex flex-col items-center justify-between min-h-[550px] bg-[radial-gradient(#f8fafc_1px,transparent_1px)] [background-size:16px_16px]">
        {/* Subtle border details */}
        <div className="absolute inset-2 border-2 border-amber-500 pointer-events-none rounded-sm" />
        
        {/* Top ribbon branding */}
        <div className="text-center space-y-2 mt-4">
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold tracking-[0.2em] text-slate-400 uppercase">
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            Dersoo Secure Ledger
          </div>
          <h2 className="text-2xl font-extrabold font-heading text-slate-900 tracking-tight">
            CERTIFICATE OF COMPLETION
          </h2>
        </div>

        {/* Award seal icon */}
        <div className="my-6 relative flex items-center justify-center">
          <div className="w-24 h-24 rounded-full bg-slate-900 flex items-center justify-center text-amber-500 border-4 border-amber-500 shadow-xl relative z-10">
            <Award className="w-12 h-12" />
          </div>
          {/* Glowing background halo */}
          <div className="absolute w-28 h-28 bg-amber-400/20 rounded-full blur-md animate-pulse" />
        </div>

        {/* Certificate text core body */}
        <div className="text-center max-w-xl space-y-4">
          <p className="font-serif italic text-slate-400 text-sm">This is proudly awarded to</p>
          <h3 className="text-3xl font-extrabold text-slate-900 font-heading tracking-tight border-b-2 border-slate-200 pb-2 inline-block px-8">
            {verification.student.name}
          </h3>
          <p className="text-slate-500 text-xs leading-relaxed font-semibold max-w-md mx-auto mt-2">
            for successfully satisfying all course prerequisites, testing modules, and interactive assignment requirements under DERSOO mentorship guidelines for:
          </p>
          <h4 className="text-lg font-bold font-heading text-slate-800">
            {verification.course.title}
          </h4>
        </div>

        {/* Signatures & details footers */}
        <div className="w-full grid grid-cols-3 gap-6 items-end mt-8 border-t border-slate-150 pt-8 text-center text-[10px] text-slate-400 font-bold tracking-wider">
          {/* Verification Date */}
          <div className="space-y-1">
            <Calendar className="w-4 h-4 mx-auto text-slate-400" />
            <p className="text-slate-800">
              {new Date(verification.issuedAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            <p className="border-t border-slate-100 pt-1 uppercase">Issued Date</p>
          </div>

          {/* Verification status badge */}
          <div className="space-y-1">
            <div className="flex items-center justify-center gap-1 text-emerald-600 bg-emerald-50 border border-emerald-250 rounded-full py-1 px-3.5 max-w-[150px] mx-auto">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>VERIFIED</span>
            </div>
            <p className="font-mono pt-1 text-[9px]">{verification.credentialId}</p>
          </div>

          {/* Instructor Signature */}
          <div className="space-y-1">
            <div className="font-serif italic text-sm text-slate-800 tracking-normal mb-1">
              Sarah Johnson
            </div>
            <div className="flex items-center justify-center gap-1 text-slate-400">
              <UserCheck className="w-3.5 h-3.5" />
              <span>INSTRUCTOR</span>
            </div>
            <p className="border-t border-slate-100 pt-1 uppercase">Instructor</p>
          </div>
        </div>
      </div>
    </div>
  );
}
