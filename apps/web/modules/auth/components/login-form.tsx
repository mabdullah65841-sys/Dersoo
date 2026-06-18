'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoginSchema, LoginInput } from '@dersoo/validation';
import { useAuthStore } from '../../../store/auth';
import { useRouter } from 'next/navigation';
import { KeyRound, Mail, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LoginForm() {
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  const setSession = useAuthStore((state) => state.setSession);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema as any),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setApiError(null);
    setSubmitting(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Invalid email or password credentials.');
      }

      const { accessToken, user } = result.data;
      setSession(accessToken, user);

      // Perform role-based routing redirections
      if (user.role === 'ADMIN' || user.role === 'MODERATOR') {
        router.push('/admin');
      } else if (user.role === 'STUDENT') {
        router.push('/student');
      } else if (user.role === 'TUTOR') {
        router.push('/tutor');
      } else {
        router.push('/student'); // default fall-through dashboard
      }
    } catch (err: any) {
      setApiError(err.message || 'Network connection failed. Make sure api is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 bg-white border border-slate-200 rounded-brand shadow-md">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-brand-primary">Welcome Back</h2>
        <p className="text-sm text-slate-500 mt-1">Access your learning, tutoring, and growth console</p>
      </div>

      {apiError && (
        <div className="p-3 mb-4 bg-red-50 border border-red-200 rounded-brand text-xs text-red-600 font-medium">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-brand-primary uppercase tracking-wider mb-1">
            Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="email"
              placeholder="ali@dersoo.com"
              {...register('email')}
              className={`w-full pl-9 pr-4 py-2 border rounded-brand text-sm focus:outline-none transition-all ${
                errors.email
                  ? 'border-red-400 focus:ring-1 focus:ring-red-400'
                  : 'border-slate-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary'
              }`}
            />
          </div>
          {errors.email && (
            <p className="text-xs text-red-500 mt-1 font-medium">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-brand-primary uppercase tracking-wider mb-1">
            Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <KeyRound className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="password"
              placeholder="••••••••"
              {...register('password')}
              className={`w-full pl-9 pr-4 py-2 border rounded-brand text-sm focus:outline-none transition-all ${
                errors.password
                  ? 'border-red-400 focus:ring-1 focus:ring-red-400'
                  : 'border-slate-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary'
              }`}
            />
          </div>
          {errors.password && (
            <p className="text-xs text-red-500 mt-1 font-medium">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 px-4 bg-brand-primary text-white text-sm font-semibold rounded-brand hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow active:scale-[0.98]"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing In...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="text-center mt-6 pt-4 border-t border-slate-100">
        <p className="text-xs text-slate-500">
          New to DERSOO?{' '}
          <Link href="/register" className="font-semibold text-brand-secondary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
