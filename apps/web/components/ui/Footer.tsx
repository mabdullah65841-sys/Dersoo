'use client';

import React from 'react';
import Link from 'next/link';
import { Linkedin, Instagram, Github, Mail, ShieldCheck, Youtube, Globe, Heart } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="relative bg-slate-950 border-t border-slate-800/50 text-slate-400 text-sm mt-auto w-full overflow-hidden">
      {/* Ambient background effects */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none translate-y-1/2" />

      <div className="max-w-7xl mx-auto relative z-10 px-6 lg:px-8">
        {/* Main footer content */}
        <div className="py-16 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-10 lg:gap-14">

          {/* Brand Column */}
          <div className="md:col-span-4 space-y-5">
            <Logo showText={true} light={true} />

            <p className="text-slate-400 leading-relaxed text-[13px] font-medium pr-4 max-w-sm">
              The world&apos;s most advanced digital learning ecosystem. Empowering students, educational creators, and enterprises globally.
            </p>

            {/* Social icons */}
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { href: 'https://linkedin.com', icon: Linkedin, label: 'LinkedIn' },
                { href: 'https://instagram.com', icon: Instagram, label: 'Instagram' },
                { href: 'https://github.com', icon: Github, label: 'GitHub' },
                { href: 'https://youtube.com', icon: Youtube, label: 'YouTube' },
                { href: 'mailto:support@dersoo.edu', icon: Mail, label: 'Email' },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="w-9 h-9 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-center text-slate-500 hover:text-white hover:border-emerald-500/30 hover:bg-slate-800 transition-all duration-300 hover:-translate-y-0.5"
                >
                  <social.icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Marketplace Column */}
          <div className="md:col-span-2 space-y-4">
            <span className="font-heading font-bold uppercase text-[10px] text-slate-200 tracking-widest block">
              Marketplace
            </span>
            <ul className="space-y-3 font-medium text-[13px]">
              {[
                { href: '/find-tutors', label: 'Find Tutors' },
                { href: '/explore-courses', label: 'Explore Courses' },
                { href: '/pricing', label: 'Platform Pricing' },
                { href: '/register?role=TUTOR', label: 'Become a Creator' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white transition-all duration-300 hover:translate-x-1 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 rounded px-1 -ml-1"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ecosystem Column */}
          <div className="md:col-span-2 space-y-4">
            <span className="font-heading font-bold uppercase text-[10px] text-slate-200 tracking-widest block">
              Ecosystem
            </span>
            <ul className="space-y-3 font-medium text-[13px]">
              {[
                { href: '/login', label: 'Student Dashboard' },
                { href: '/login?role=TUTOR', label: 'Tutor Portal' },
                { href: '/pricing', label: 'Enterprise Plans' },
                { href: '#press', label: 'Press & Media' },
              ].map((link) => (
                <li key={link.label}>
                  {link.href.startsWith('#') ? (
                    <a 
                      href={link.href} 
                      className="text-slate-400 hover:text-white transition-all duration-300 hover:translate-x-1 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 rounded px-1 -ml-1"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link 
                      href={link.href} 
                      className="text-slate-400 hover:text-white transition-all duration-300 hover:translate-x-1 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 rounded px-1 -ml-1"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Trust & Security Card */}
          <div className="md:col-span-4 space-y-4">
            <span className="font-heading font-bold uppercase text-[10px] text-slate-200 tracking-widest block">
              Security
            </span>

            <div className="bg-slate-900/50 border border-slate-800/60 rounded-2xl p-5 space-y-4 backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="text-slate-350 text-[12px] leading-relaxed font-medium">
                  All transactions are fully SSL-encrypted and processed via Stripe with 0% platform holdback.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/60">
                <span className="text-[10px] bg-slate-800/60 border border-slate-700/50 text-slate-250 font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Stripe Partner
                </span>
                <span className="text-[10px] bg-slate-800/60 border border-slate-700/50 text-slate-250 font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  SSL Secured
                </span>
                <span className="text-[10px] bg-slate-800/60 border border-slate-700/50 text-slate-250 font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5">
                  <Globe className="w-3 h-3 text-indigo-400 animate-spin-slow" />
                  GDPR Ready
                </span>
              </div>

              <ul className="space-y-2 font-medium text-[12px] pt-1">
                <li>
                  <a href="#terms" className="text-slate-400 hover:text-white transition-colors block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded px-1 -ml-1">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#privacy" className="text-slate-400 hover:text-white transition-colors block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded px-1 -ml-1">
                    Privacy & GDPR Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-slate-800/50 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-medium">
          <div className="flex items-center gap-1.5">
            <span>© {new Date().getFullYear()} DERSOO Inc.</span>
            <span className="text-slate-700">·</span>
            <span className="inline-flex items-center gap-1">
              Made with <Heart className="w-3 h-3 text-rose-500 animate-pulse" /> for Education
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#privacy" className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded">Privacy Policy</a>
            <a href="#terms" className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded">Terms of Use</a>
            <a href="#cookies" className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
