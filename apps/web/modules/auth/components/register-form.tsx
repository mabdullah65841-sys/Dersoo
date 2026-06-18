'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RegisterSchema, RegisterInput, UserRole } from '@dersoo/validation';
import { useAuthStore } from '../../../store/auth';
import { useRouter } from 'next/navigation';
import { Mail, KeyRound, User, Loader2, ArrowRight, BookOpen, Presentation } from 'lucide-react';
import Link from 'next/link';

export default function RegisterForm() {
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const setSession = useAuthStore((state) => state.setSession);
  const router = useRouter();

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

  const onSubmit = async (data: RegisterInput) => {
    setApiError(null);
    setSubmitting(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Registration failed. Try a different email.');
      }

      const { accessToken, user } = result.data;
      setSession(accessToken, user);

      // Routing redirection
      if (user.role === 'STUDENT') {
        router.push('/student');
      } else if (user.role === 'TUTOR') {
        router.push('/tutor');
      } else {
        router.push('/student');
      }
    } catch (err: any) {
      setApiError(err.message || 'Network connection failed. Verify NestJS backend is online.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-lg p-8 bg-white border border-slate-200 rounded-brand shadow-md">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-brand-primary">Create Your Account</h2>
        <p className="text-sm text-slate-500 mt-1">Join the next-generation global educational ecosystem</p>
      </div>

      {apiError && (
        <div className="p-3 mb-4 bg-red-50 border border-red-200 rounded-brand text-xs text-red-600 font-medium">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Interactive Role Toggle */}
        <div>
          <label className="block text-xs font-semibold text-brand-primary uppercase tracking-wider mb-2 text-center">
            Choose Your Platform Experience
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setValue('role', UserRole.STUDENT)}
              className={`p-4 border rounded-brand text-left flex flex-col items-center justify-center transition-all cursor-pointer ${
                selectedRole === UserRole.STUDENT
                  ? 'border-brand-primary bg-slate-50 ring-2 ring-brand-primary/10'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <BookOpen className={`h-6 w-6 mb-2 ${selectedRole === UserRole.STUDENT ? 'text-brand-primary' : 'text-slate-400'}`} />
              <span className="text-sm font-semibold text-brand-primary">I want to Learn</span>
              <span className="text-[10px] text-slate-400 mt-0.5 text-center">Book tutoring and acquire credentials</span>
            </button>

            <button
              type="button"
              onClick={() => setValue('role', UserRole.TUTOR)}
              className={`p-4 border rounded-brand text-left flex flex-col items-center justify-center transition-all cursor-pointer ${
                selectedRole === UserRole.TUTOR
                  ? 'border-brand-secondary bg-emerald-50/20 ring-2 ring-brand-secondary/10'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <Presentation className={`h-6 w-6 mb-2 ${selectedRole === UserRole.TUTOR ? 'text-brand-secondary' : 'text-slate-400'}`} />
              <span className="text-sm font-semibold text-brand-primary">I want to Teach</span>
              <span className="text-[10px] text-slate-400 mt-0.5 text-center">Offer sessions and generate earnings</span>
            </button>
          </div>
          {errors.role && (
            <p className="text-xs text-red-500 mt-1 text-center font-medium">{errors.role.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-brand-primary uppercase tracking-wider mb-1">
            Full Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Ali Hassan"
              {...register('name')}
              className={`w-full pl-9 pr-4 py-2 border rounded-brand text-sm focus:outline-none transition-all ${
                errors.name
                  ? 'border-red-400 focus:ring-1 focus:ring-red-400'
                  : 'border-slate-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary'
              }`}
            />
          </div>
          {errors.name && (
            <p className="text-xs text-red-500 mt-1 font-medium">{errors.name.message}</p>
          )}
        </div>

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
          className={`w-full py-2.5 px-4 text-white text-sm font-semibold rounded-brand transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow active:scale-[0.98] ${
            selectedRole === UserRole.TUTOR
              ? 'bg-brand-secondary hover:bg-emerald-600'
              : 'bg-brand-primary hover:bg-slate-800'
          }`}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating Account...
            </>
          ) : (
            <>
              Register Now
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="text-center mt-6 pt-4 border-t border-slate-100">
        <p className="text-xs text-slate-500">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-brand-primary hover:underline">
            Sign in instead
          </Link>
        </p>
      </div>
    </div>
  );
}
