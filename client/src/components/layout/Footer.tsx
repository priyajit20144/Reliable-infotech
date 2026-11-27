import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Youtube,
  ArrowUp,
  Rocket,
  ArrowRight,
  Github,
  Copy,
  Check,
  Zap,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText('contact@reliableinfotech.io');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  return (
    <footer className="w-full bg-[#0B0B0B] border-t border-[#262626] pt-16 pb-12 text-[#8D8D8D] select-none relative overflow-hidden">
      <div className="max-w-7xl 2xl:max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* ========================================================================= */}
        {/* 1. MAIN GRID (5 Columns)                                                  */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-12 border-b border-[#262626] text-left items-start">
          
          {/* Column 1: Brand Info (col-span-3) */}
          <div className="lg:col-span-3 space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group w-fit">
              <div className="w-8 h-8 rounded border border-[#363636] bg-[#181818] p-1 flex items-center justify-center transition-transform group-hover:scale-105">
                <img
                  src="/reliable-symbol.png"
                  alt="Reliable InfoTech Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-[15px] font-semibold text-[#EEEEEE] tracking-tight flex items-center">
                <span>Reliable</span>
                <span className="text-[#8D8D8D] font-serif italic ml-1.5 font-normal text-base">InfoTech</span>
              </span>
            </Link>

            <p className="text-xs text-[#8D8D8D] leading-relaxed max-w-xs font-normal">
              We engineer scalable web applications, enterprise software, e-commerce architectures and custom digital products for businesses worldwide.
            </p>

            {/* Live Operational Status Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-[#181818] border border-[#262626] text-[11px] font-mono text-[#EEEEEE]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EEEEEE] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#EEEEEE]" />
              </span>
              <span>Available for New Projects</span>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-2 pt-1">
              {[
                { Icon: Facebook, href: 'https://facebook.com', label: 'Facebook' },
                { Icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
                { Icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
                { Icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
                { Icon: Youtube, href: 'https://youtube.com', label: 'YouTube' },
                { Icon: Github, href: 'https://github.com', label: 'GitHub' },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded bg-[#181818] hover:bg-[#EEEEEE] border border-[#262626] hover:border-white flex items-center justify-center text-[#8D8D8D] hover:text-[#121212] hover:-translate-y-0.5 transition-all duration-200"
                  aria-label={label}
                  title={label}
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Links (col-span-2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#EEEEEE]" />
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs">
              {[
                { to: '/', label: 'Home' },
                { to: '/projects', label: 'Projects' },
                { to: '/services', label: 'Services' },
                { to: '/about', label: 'About' },
                { to: '/contact', label: 'Contact' },
              ].map((item, idx) => (
                <li key={idx}>
                  <Link
                    to={item.to}
                    className="group flex items-center gap-1.5 hover:text-white transition-all duration-200 hover:translate-x-1"
                  >
                    <span className="w-1 h-1 rounded-full bg-transparent group-hover:bg-[#EEEEEE] transition-colors" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Services (col-span-2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A1A1AA]" />
              Services
            </h4>
            <ul className="space-y-2 text-xs">
              {[
                'Web Development',
                'E-Commerce',
                'Custom Software',
                'UI/UX Design',
                'Cloud & Maintenance',
              ].map((service, idx) => (
                <li key={idx}>
                  <Link
                    to="/services"
                    className="group flex items-center gap-1.5 hover:text-white transition-all duration-200 hover:translate-x-1"
                  >
                    <span className="w-1 h-1 rounded-full bg-transparent group-hover:bg-[#EEEEEE] transition-colors" />
                    <span>{service}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Details (col-span-2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#71717A]" />
              Contact
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li className="relative group">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="flex items-center gap-2 text-left hover:text-white transition-colors w-full focus:outline-none"
                  title="Click to copy email address"
                >
                  <div className="w-6 h-6 rounded bg-[#181818] border border-[#262626] flex items-center justify-center shrink-0 group-hover:bg-[#222222] text-[#EEEEEE] transition-colors">
                    {copiedEmail ? <Check className="w-3 h-3 text-white" /> : <Mail className="w-3 h-3" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="block truncate text-[#C9C9C9] group-hover:text-white">
                      contact@reliableinfotech.io
                    </span>
                    <span className="text-[10px] text-[#8D8D8D] group-hover:text-[#EEEEEE] flex items-center gap-1 mt-0.5 font-mono">
                      {copiedEmail ? (
                        <span className="text-white font-semibold flex items-center gap-1">
                          <Check className="w-2.5 h-2.5" /> Copied to clipboard!
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <Copy className="w-2.5 h-2.5" /> Click to copy
                        </span>
                      )}
                    </span>
                  </div>
                </button>
              </li>
              <li className="flex items-center gap-2 group">
                <div className="w-6 h-6 rounded bg-[#181818] border border-[#262626] flex items-center justify-center shrink-0 text-[#EEEEEE] group-hover:bg-[#222222] transition-colors">
                  <Phone className="w-3 h-3" />
                </div>
                <a href="tel:+15551234567" className="text-[#C9C9C9] hover:text-white transition-colors">
                  +1 (555) 123-4567
                </a>
              </li>
              <li className="flex items-center gap-2 group">
                <div className="w-6 h-6 rounded bg-[#181818] border border-[#262626] flex items-center justify-center shrink-0 text-[#EEEEEE] group-hover:bg-[#222222] transition-colors">
                  <MapPin className="w-3 h-3" />
                </div>
                <span className="text-[#C9C9C9]">Berkeley, CA, USA</span>
              </li>
              <li className="pt-1">
                <div className="px-2.5 py-1 rounded bg-[#181818] border border-[#262626] text-[10px] font-mono text-[#A1A1AA] flex items-center gap-1.5">
                  <Zap className="w-3 h-3 text-[#EEEEEE] shrink-0" />
                  <span>Avg. response time: &lt; 2 hours</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Column 5: Right Banner "Have a project in mind?" (col-span-3) */}
          <div className="md:col-span-2 lg:col-span-3">
            <div className="rounded bg-gradient-to-br from-[#181818] via-[#141414] to-[#101010] border border-[#363636] p-5 space-y-3 text-left shadow-sm relative overflow-hidden group hover:border-[#EEEEEE]/40 transition-all duration-300">
              {/* Background ambient shine */}
              <div className="absolute -right-10 -bottom-10 w-28 h-28 bg-white/[0.04] rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />

              <div className="w-9 h-9 rounded bg-[#1E1E1E] border border-[#363636] text-[#EEEEEE] flex items-center justify-center group-hover:scale-105 transition-all">
                <Rocket className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <span>Have a project in mind?</span>
                </h4>
                <p className="text-[11px] text-[#A1A1AA] mt-1 leading-relaxed">
                  Let&#39;s bring your ideas to life with our expert full-stack engineering team.
                </p>
              </div>
              <Link
                to="/request"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded text-xs font-semibold text-[#121212] bg-[#EEEEEE] hover:bg-white shadow-sm transition-all hover:scale-[1.02] active:scale-95 group/btn"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* 2. BOTTOM BAR: Copyright, Attribution, Legal Links & Uptime Status        */}
        {/* ========================================================================= */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#8D8D8D]">
          {/* Copyright & Maker Attribution */}
          <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 text-center md:text-left">
            <p>© 2026 Reliable Info Tech. All rights reserved.</p>
            <span className="hidden sm:inline text-[#363636]" aria-hidden="true">
              •
            </span>
            <p className="font-mono text-[11px] text-[#A1A1AA]">
              Made by <span className="text-[#EEEEEE] font-semibold">Priyajit Das</span>
            </p>
          </div>

          {/* Legal Links & Status */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 text-center">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#A1A1AA] bg-[#181818] px-2.5 py-0.5 rounded border border-[#262626]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#EEEEEE] animate-pulse" />
              <span>99.9% Uptime</span>
            </div>
          </div>
        </div>

      </div>

      {/* Floating Back-to-Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full bg-[#EEEEEE] hover:bg-white text-[#121212] shadow-glow-primary hover:scale-110 active:scale-95 transition-all duration-200 flex items-center justify-center group"
        title="Back to Top"
        aria-label="Back to top"
      >
        <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
      </button>
    </footer>
  );
};
