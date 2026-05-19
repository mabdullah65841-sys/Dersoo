'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Check, 
  HelpCircle, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  ArrowRight,
  Info,
  DollarSign
} from 'lucide-react';
import { Logo } from '../../components/ui/Logo';
import { Footer } from '../../components/ui/Footer';

interface Plan {
  name: string;
  priceMonthly: number;
  priceYearly: number;
  description: string;
  features: string[];
  ctaText: string;
  ctaLink: string;
  popular?: boolean;
  roleTrigger?: string;
}

const PLANS: Plan[] = [
  {
    name: 'Free Learner',
    priceMonthly: 0,
    priceYearly: 0,
    description: 'Perfect for students exploring courses and booking occasional 1-on-1 tutoring sessions.',
    features: [
      'Enroll in any public recorded courses',
      'Book verified mentors and tutors globally',
      'Basic student dashboard & progress tracking',
      'Limit of 5 free AI-Tutor questions daily',
      'Standard messaging with active tutors',
    ],
    ctaText: 'Sign Up Free',
    ctaLink: '/register?role=STUDENT',
  },
  {
    name: 'Pro Creator',
    priceMonthly: 49,
    priceYearly: 39,
    description: 'For professional tutors and educational creators seeking to scale their teaching brand and audience.',
    features: [
      'Publish unlimited recorded/live courses',
      'Monetization dashboard with 0% platform fee',
      'Premium personal branding profile builder',
      'Advanced analytics on student completion',
      'Priority listed in the Find Tutors directory',
      'Unlimited AI cognitive assistant tool calls',
      'Custom certificates for your course syllabus',
    ],
    ctaText: 'Start Pro Trial',
    ctaLink: '/register?role=TUTOR',
    popular: true,
  },
  {
    name: 'Enterprise',
    priceMonthly: 299,
    priceYearly: 249,
    description: 'Complete infrastructure for universities, institutions, and corporate training centers.',
    features: [
      'Everything in Pro, plus:',
      'Bulk licensing options for 50+ students',
      'Custom domains (e.g. academy.yourbrand.com)',
      'Dedicated institutional manager & live chat',
      'Granular API integrations & webhook access',
      'Single Sign-On (SSO) & corporate authentication',
      'Advanced moderation & custom grading controls',
    ],
    ctaText: 'Talk to Sales',
    ctaLink: '/login',
  },
];

const FAQS = [
  {
    question: 'How do tutoring payouts work for creators?',
    answer: 'Tutors keep 100% of their set hourly rates under our subscription plans. Platform transaction commissions are processed securely through Stripe/Supabase and are directly deposited into your connected bank account weekly.',
  },
  {
    question: 'Can I change or cancel my plan at any time?',
    answer: 'Yes! You can toggle between monthly and yearly billing or cancel your subscription directly from your settings panel. Cancellations take effect at the end of your current billing cycle with no hidden penalties.',
  },
  {
    question: 'What is the limit of students on the Pro Creator Plan?',
    answer: 'There are absolutely no limits! You can publish unlimited courses and enroll millions of students under your Pro portfolio without experiencing any additional fees or data bandwidth costs.',
  },
  {
    question: 'Does DERSOO provide verified certificates?',
    answer: 'Yes. Courses completed on DERSOO generate premium PDF certificates of completion with verified cryptographic IDs that students can share directly onto LinkedIn or their professional resumes.',
  },
];

export default function Pricing() {
  const [isYearly, setIsYearly] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 selection:bg-emerald-500/10 antialiased font-sans">
      
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 py-4 lg:px-12 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-8">
          <Link href="/">
            <Logo showText={true} />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-500 uppercase tracking-wider">
            <Link href="/find-tutors" className="hover:text-slate-900 transition-colors">
              Find Tutors
            </Link>
            <Link href="/explore-courses" className="hover:text-slate-900 transition-colors">
              Explore Courses
            </Link>
            <Link href="/pricing" className="text-slate-900 border-b-2 border-slate-900 pb-1 transition-colors">
              Pricing
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wider">
          <Link
            href="/login"
            className="px-4.5 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-full transition-all"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-4.5 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-full transition-all shadow-sm"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Pricing Head Banner */}
      <main className="flex-1 py-12 px-6 lg:px-12 max-w-7xl mx-auto w-full space-y-12">
        
        {/* Intro */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-150 rounded-full text-[10px] font-black text-emerald-700 uppercase tracking-wider">
            <Sparkles className="h-3 w-3 text-emerald-600" />
            Flexible SaaS Pricing Models
          </div>
          <h1 className="text-3xl sm:text-4.5xl font-extrabold tracking-tight font-heading text-slate-900 leading-tight">
            Predictable Plans for <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-indigo-600">Every Stage</span>
          </h1>
          <p className="text-sm text-slate-500 font-semibold leading-relaxed">
            Choose the membership tier that fits your educational or tutoring monetization goal. Save 20% by subscribing to our annual package.
          </p>

          {/* Toggle Switch */}
          <div className="flex items-center justify-center gap-3 pt-6">
            <span className={`text-xs font-bold ${!isYearly ? 'text-slate-900' : 'text-slate-400'}`}>Monthly</span>
            <button
              onClick={() => setIsYearly(!isYearly)}
              className="relative w-12 h-6.5 bg-slate-200 hover:bg-slate-300 rounded-full p-1 transition-colors cursor-pointer"
            >
              <div 
                className={`w-4.5 h-4.5 bg-slate-900 rounded-full shadow-sm transition-all transform ${
                  isYearly ? 'translate-x-5.5' : 'translate-x-0'
                }`} 
              />
            </button>
            <span className={`text-xs font-bold flex items-center gap-1.5 ${isYearly ? 'text-indigo-650' : 'text-slate-400'}`}>
              Yearly 
              <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-150 text-indigo-700 text-[9px] font-black uppercase rounded-full tracking-wider shrink-0">
                Save 20%
              </span>
            </span>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch pt-6">
          {PLANS.map((plan) => {
            const price = isYearly ? plan.priceYearly : plan.priceMonthly;
            return (
              <div 
                key={plan.name}
                className={`bg-white border rounded-3xl p-8 shadow-xs flex flex-col justify-between h-[580px] relative group hover:shadow-md transition-all duration-300 ${
                  plan.popular 
                    ? 'border-emerald-500 ring-2 ring-emerald-500/10' 
                    : 'border-slate-200/80'
                }`}
              >
                {plan.popular && (
                  <span className="absolute top-0 left-1/2 -translate-y-1/2 -translate-x-1/2 bg-emerald-500 text-slate-900 text-[9px] font-black uppercase tracking-widest px-4 py-1 rounded-full shadow-xs">
                    MOST POPULAR CHOICE
                  </span>
                )}

                <div className="space-y-6">
                  <div>
                    <h3 className="font-heading font-black text-xl text-slate-900">{plan.name}</h3>
                    <p className="text-xs text-slate-400 font-semibold mt-2.5 leading-relaxed min-h-8">
                      {plan.description}
                    </p>
                  </div>

                  {/* Price display */}
                  <div className="flex items-baseline gap-1 border-t border-b border-slate-50 py-4">
                    <span className="text-3.5xl font-black font-heading text-slate-900">${price}</span>
                    <span className="text-slate-400 text-xs font-semibold">
                      {price === 0 ? '' : isYearly ? '/ month, billed annually' : '/ month'}
                    </span>
                  </div>

                  {/* Features List */}
                  <div className="space-y-3 flex-1 overflow-y-auto max-h-[220px] pr-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">
                      WHAT'S INCLUDED
                    </span>
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-start gap-2.5 text-xs text-slate-650 font-semibold">
                        <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-50">
                  <Link
                    href={plan.ctaLink}
                    className={`w-full py-3 rounded-xl text-xs font-extrabold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                      plan.popular
                        ? 'bg-slate-900 hover:bg-slate-800 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {plan.ctaText} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Feature Comparison Table */}
        <section className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-xs space-y-6">
          <h2 className="text-lg font-black font-heading text-slate-900 tracking-tight">
            Detailed Plan Comparison
          </h2>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-semibold">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400">
                  <th className="py-4 font-black uppercase tracking-wider">Features & Limits</th>
                  <th className="py-4 font-black uppercase tracking-wider text-center">Free Learner</th>
                  <th className="py-4 font-black uppercase tracking-wider text-center">Pro Creator</th>
                  <th className="py-4 font-black uppercase tracking-wider text-center">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-slate-700">
                <tr>
                  <td className="py-4 font-bold text-slate-900">Platform Booking Commission</td>
                  <td className="py-4 text-center">15%</td>
                  <td className="py-4 text-center font-extrabold text-emerald-600">0%</td>
                  <td className="py-4 text-center font-extrabold text-emerald-600">0%</td>
                </tr>
                <tr>
                  <td className="py-4 font-bold text-slate-900">Course Syllabus Builder</td>
                  <td className="py-4 text-center">Preview only</td>
                  <td className="py-4 text-center">Unlimited</td>
                  <td className="py-4 text-center">Unlimited</td>
                </tr>
                <tr>
                  <td className="py-4 font-bold text-slate-900">Cognitive AI-Tutor Limits</td>
                  <td className="py-4 text-center">5 questions / day</td>
                  <td className="py-4 text-center">Unlimited</td>
                  <td className="py-4 text-center">Unlimited</td>
                </tr>
                <tr>
                  <td className="py-4 font-bold text-slate-900">Custom Domain Integration</td>
                  <td className="py-4 text-center">—</td>
                  <td className="py-4 text-center">—</td>
                  <td className="py-4 text-center">Yes</td>
                </tr>
                <tr>
                  <td className="py-4 font-bold text-slate-900">Single Sign-On (SSO) Support</td>
                  <td className="py-4 text-center">—</td>
                  <td className="py-4 text-center">—</td>
                  <td className="py-4 text-center">Yes</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQs Accordion */}
        <section className="max-w-3xl mx-auto space-y-8 py-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-black font-heading text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-slate-450 uppercase font-black tracking-wider">
              Everything you need to know about our plans & policies
            </p>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div 
                  key={index}
                  className="bg-white border border-slate-200/80 rounded-xl overflow-hidden transition-all shadow-xs"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full p-5 flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="text-sm font-bold text-slate-800 pr-4">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs text-slate-500 font-semibold leading-relaxed border-t border-slate-50">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Trust Indicators */}
        <section className="text-center space-y-4 bg-slate-900 text-white rounded-3xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.06)_0,transparent_70%)]" />
          <div className="max-w-md mx-auto space-y-3.5 relative z-10">
            <ShieldCheck className="h-10 w-10 text-emerald-450 mx-auto" />
            <h3 className="font-heading font-black text-lg text-slate-50">Security & Safe Learning Guaranteed</h3>
            <p className="text-slate-400 text-xs font-semibold leading-relaxed">
              We protect all student interactions with SSL-encryption, strict verification standards, and secure Stripe payouts.
            </p>
          </div>
        </section>

      </main>

      {/* Footer */}
      <Footer />

    </div>
  );
}
