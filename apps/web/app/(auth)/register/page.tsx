'use client';

import { useState, useEffect, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RegisterSchema, RegisterInput, UserRole } from '@dersoo/validation';
import { useAuthStore } from '../../../store/auth';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Eye,
  EyeOff,
  User as UserIcon,
  GraduationCap,
  Loader2,
  AlertCircle,
  Star,
  CheckCircle2,
} from 'lucide-react';
import Link from 'next/link';
import { Logo } from '../../../components/ui/Logo';
import { motion, AnimatePresence } from 'framer-motion';

function RegisterForm() {
  const [apiError, setApiError] = useState<string | null>(null);
  const [emailExists, setEmailExists] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const setSession = useAuthStore((state) => state.setSession);
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema as any),
    defaultValues: {
      email: '',
      password: '',
      name: '',
      role: UserRole.STUDENT,
    },
  });

  const selectedRole = watch('role');

  // Read role from URL query param
  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam === 'TUTOR' || roleParam === 'CREATOR') {
      setValue('role', UserRole.TUTOR);
    }
  }, [searchParams, setValue]);

  const onSubmit = async (data: RegisterInput) => {
    if (!agreeTerms) {
      setApiError('You must agree to the Terms of Service and Privacy Policy.');
      return;
    }

    setApiError(null);
    setEmailExists(false);
    setSubmitting(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const msg: string = result.message || 'Registration failed. Try a different email.';
        if (
          msg.toLowerCase().includes('already exists') ||
          msg.toLowerCase().includes('email') ||
          response.status === 409
        ) {
          setEmailExists(true);
        }
        throw new Error(msg);
      }

      const { accessToken, user } = result.data;
      setSession(accessToken, user);

      if (user.role === 'STUDENT') {
        router.push('/student');
      } else if (user.role === 'TUTOR') {
        router.push('/tutor');
      } else {
        router.push('/student');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network connection failed. Verify NestJS backend is online.';
      setApiError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const isStudent = selectedRole === UserRole.STUDENT;
  const isTutor = selectedRole === UserRole.TUTOR;

  return (
    <div className="min-h-screen flex bg-white font-sans selection:bg-emerald-500/20">
      {/* ─── LEFT: Brand Showcase Panel (42%, hidden on mobile/tablet) ─── */}
      <div className="hidden lg:flex lg:w-[42%] bg-[#0B1724] flex-col justify-between p-12 relative overflow-hidden">
        {/* Deep Slate/Teal/Blue radial gradient backdrop */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-slate-900/40 via-[#0B1724] to-[#050C14]" />
        
        {/* Glow orbs */}
        <div className="absolute top-[15%] right-[-5%] w-[320px] h-[320px] rounded-full bg-emerald-500/5 blur-[80px]" />
        <div className="absolute bottom-[10%] left-[-5%] w-[350px] h-[350px] rounded-full bg-teal-500/5 blur-[90px]" />

        {/* Brand Header */}
        <div className="relative z-10">
          <Logo showText={true} light={true} size="lg" />
        </div>

        {/* Testimonial Glass Card */}
        <div className="relative z-10 my-auto py-8">
          <div className="bg-white/[0.03] border border-white/[0.08] rounded-3xl p-6 md:p-8 backdrop-blur-md shadow-2xl">
            {/* Stars */}
            <div className="flex gap-1 mb-5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-emerald-400 text-emerald-400" />
              ))}
            </div>
            {/* Quote */}
            <p className="text-slate-100 text-lg md:text-xl font-heading font-semibold leading-snug tracking-tight">
              &ldquo;Dersoo didn&apos;t just provide a platform; they provided a global stage. In six months, my curriculum reached students across 40 countries, turning my passion into a thriving education enterprise.&rdquo;
            </p>
            {/* Author */}
            <div className="flex items-center gap-4 mt-6">
              <img
                className="w-11 h-11 rounded-full object-cover border border-white/10"
                src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&h=120"
                alt="Dr. Sarah Jenkins"
              />
              <div>
                <div className="text-sm font-bold text-white">Dr. Sarah Jenkins</div>
                <div className="text-xs text-slate-400 font-medium mt-0.5">Global Curriculum Director, Tech-Ed Tutor</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom stats and leading institutions section */}
        <div className="relative z-10">
          <div className="grid grid-cols-2 gap-4 pb-6 border-b border-white/[0.08] mb-6">
            <div>
              <div className="text-2xl font-extrabold text-white tracking-tight">50,000+</div>
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Active Learners Globally</div>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-white tracking-tight">12,000+</div>
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Expert Tutors & Mentors</div>
            </div>
          </div>
          
          <div className="space-y-3">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Trusted by Leading Institutions</span>
            <div className="flex gap-4">
              <div className="w-10 h-6 bg-white/[0.06] rounded border border-white/[0.04]" />
              <div className="w-10 h-6 bg-white/[0.06] rounded border border-white/[0.04]" />
              <div className="w-10 h-6 bg-white/[0.06] rounded border border-white/[0.04]" />
              <div className="w-10 h-6 bg-white/[0.06] rounded border border-white/[0.04]" />
            </div>
          </div>
        </div>
      </div>

      {/* ─── RIGHT: Register Form (58%) ─── */}
      <div className="flex-1 flex flex-col justify-between px-6 py-8 md:px-16 lg:px-24 bg-white relative overflow-y-auto">
        <div /> {/* Spacer */}

        <div className="w-full max-w-[440px] mx-auto py-6">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-[2.25rem] font-heading font-extrabold text-slate-900 tracking-tight leading-tight">
              Join the Future of Education
            </h1>
            <p className="mt-2 text-sm text-slate-500 font-medium leading-relaxed">
              Start your journey as a student or tutor today.
            </p>
          </div>

          {/* Role Toggle Switch Cards */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <button
              type="button"
              onClick={() => setValue('role', UserRole.STUDENT)}
              className={`relative flex flex-col items-start p-5 border-2 rounded-2xl transition-all duration-200 text-left cursor-pointer active:scale-98 ${
                isStudent
                  ? 'border-emerald-600 bg-emerald-50/30 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {isStudent && (
                <div className="absolute top-4 right-4 text-emerald-600">
                  <CheckCircle2 className="w-5 h-5 fill-emerald-100" />
                </div>
              )}
              <div className={`p-2.5 rounded-xl mb-3 transition-colors ${isStudent ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' : 'bg-slate-100 text-slate-500'}`}>
                <UserIcon className="w-5 h-5" />
              </div>
              <span className={`text-sm font-bold ${isStudent ? 'text-emerald-950' : 'text-slate-700'}`}>Student</span>
              <span className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">Enroll in courses and find mentors</span>
            </button>

            <button
              type="button"
              onClick={() => setValue('role', UserRole.TUTOR)}
              className={`relative flex flex-col items-start p-5 border-2 rounded-2xl transition-all duration-200 text-left cursor-pointer active:scale-98 ${
                isTutor
                  ? 'border-indigo-600 bg-indigo-50/30 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {isTutor && (
                <div className="absolute top-4 right-4 text-indigo-600">
                  <CheckCircle2 className="w-5 h-5 fill-indigo-100" />
                </div>
              )}
              <div className={`p-2.5 rounded-xl mb-3 transition-colors ${isTutor ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'bg-slate-100 text-slate-500'}`}>
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className={`text-sm font-bold ${isTutor ? 'text-indigo-950' : 'text-slate-700'}`}>Tutor</span>
              <span className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">Create courses and host live sessions</span>
            </button>
          </div>

          {/* Social OAuth Buttons */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <button
              type="button"
              className="flex items-center justify-center gap-2 py-3 px-4 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-2xl transition-all duration-200 cursor-pointer hover:shadow-xs active:scale-97"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              Google
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 py-3 px-4 bg-white border border-slate-200 hover:border-slate-355 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-2xl transition-all duration-200 cursor-pointer hover:shadow-xs active:scale-97"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#0A66C2">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.8v8.37h2.8v-4.87c0-.26.05-.52.13-.7a1.11 1.11 0 0 1 .98-.71c.53 0 .76.47.76 1.05v5.23h2.8M6.5 8.37a1.37 1.37 0 1 0 0-2.75 1.37 1.37 0 0 0 0 2.75M8 18.5V10.13H5V18.5h3z"/>
              </svg>
              LinkedIn
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="h-px bg-slate-200 flex-1" />
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">or sign up with email</span>
            <div className="h-px bg-slate-200 flex-1" />
          </div>

          {/* API Error Notification */}
          <AnimatePresence>
            {apiError && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className={`mb-5 flex items-start gap-3 p-4 rounded-2xl border ${
                  emailExists ? 'bg-amber-50 border-amber-100 text-amber-800' : 'bg-rose-50 border-rose-100 text-rose-800'
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="text-xs font-semibold leading-relaxed">{apiError}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide">
                Full Name
              </label>
              <input
                type="text"
                placeholder="John Doe"
                {...register('name')}
                className={`w-full px-4 py-3 border rounded-2xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all ${
                  errors.name
                    ? 'border-rose-300 bg-rose-50/20 focus:ring-2 focus:ring-rose-100 focus:border-rose-450'
                    : 'border-slate-200 bg-white hover:border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10'
                }`}
              />
              {errors.name && (
                <p className="text-xs text-rose-500 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide">
                Email Address
              </label>
              <input
                type="email"
                placeholder="name@company.com"
                {...register('email')}
                className={`w-full px-4 py-3 border rounded-2xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all ${
                  errors.email
                    ? 'border-rose-300 bg-rose-50/20 focus:ring-2 focus:ring-rose-100 focus:border-rose-450'
                    : 'border-slate-200 bg-white hover:border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10'
                }`}
              />
              {errors.email && (
                <p className="text-xs text-rose-500 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password')}
                  className={`w-full pl-4 pr-11 py-3 border rounded-2xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all ${
                    errors.password
                      ? 'border-rose-300 bg-rose-50/20 focus:ring-2 focus:ring-rose-100 focus:border-rose-450'
                      : 'border-slate-200 bg-white hover:border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-rose-500 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start gap-2.5 pt-2">
              <input
                id="agree"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4.5 h-4.5 mt-0.5 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
              />
              <label htmlFor="agree" className="text-xs font-semibold text-slate-500 select-none cursor-pointer leading-normal">
                I agree to the <span className="text-slate-800 hover:underline">Terms of Service</span> and <span className="text-slate-800 hover:underline">Privacy Policy</span>.
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-slate-950 hover:bg-slate-900 text-white disabled:bg-slate-300 text-sm font-bold rounded-2xl transition-all duration-200 shadow-md active:scale-97 cursor-pointer flex items-center justify-center gap-2 mt-4"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Create Your Account'
              )}
            </button>
          </form>

          {/* Login Link */}
          <p className="mt-6 text-center text-sm text-slate-600 font-semibold">
            Already have an account?{' '}
            <Link
              href="/login"
              className="text-slate-900 font-bold hover:underline transition-all"
            >
              Sign In
            </Link>
          </p>
        </div>

        {/* Footer */}
        <div className="w-full max-w-[440px] mx-auto border-t border-slate-100 pt-6 mt-6 flex justify-between items-center text-[11px] text-slate-550 font-semibold select-none">
          <span>© 2026 DERSOO Education SaaS</span>
          <div className="flex gap-4">
            <span className="hover:text-slate-800 cursor-pointer">Help Center</span>
            <span className="hover:text-slate-800 cursor-pointer">Security</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    }>
      <RegisterForm />
    </Suspense>
  );
}
