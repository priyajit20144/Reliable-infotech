import React from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Terminal,
  Cpu,
  Lock,
  Layers,
} from 'lucide-react';

interface AuthVisualPanelProps {
  mode?: 'client' | 'admin' | 'register';
}

export const AuthVisualPanel: React.FC<AuthVisualPanelProps> = ({ mode = 'client' }) => {
  const isAdmin = mode === 'admin';
  const isRegister = mode === 'register';

  return (
    <div className="nf-frame relative hidden lg:flex flex-col justify-between rounded bg-[#121212] border border-[#262626] p-8 xl:p-10 overflow-hidden shadow-2xl">
      <span className="nf-c nf-c-tl" />
      <span className="nf-c nf-c-tr" />
      <span className="nf-c nf-c-bl" />
      <span className="nf-c nf-c-br" />

      {/* Top Header Information */}
      <div className="relative z-10 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded text-[11px] font-mono tracking-wider text-[#A1A1AA] bg-[#181818] border border-[#262626]">
          {isAdmin ? (
            <>
              <ShieldCheck className="w-3.5 h-3.5 text-[#EEEEEE]" />
              <span className="font-mono text-[#EEEEEE]">ADMIN COMMAND CONSOLE</span>
            </>
          ) : isRegister ? (
            <>
              <Sparkles className="w-3.5 h-3.5 text-[#EEEEEE]" />
              <span className="font-mono text-[#EEEEEE]">DEVELOPER CLOUD PLATFORM</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span className="font-mono text-[#EEEEEE]">ENTERPRISE SECURITY GATEWAY</span>
            </>
          )}
          <span className="w-1 h-1 rounded-full bg-[#363636]" />
          <span className="text-[10px] text-[#71717A] font-mono">v2.0 LTS</span>
        </div>

        <h3 className="text-2xl font-medium text-white tracking-tight leading-snug">
          {isAdmin ? (
            <span>
              Real-Time Oversight & <br />
              <span className="font-serif italic text-white/90">Infrastructure Controls</span>
            </span>
          ) : isRegister ? (
            <span>
              Accelerate Digital Projects with <br />
              <span className="font-serif italic text-white/90">Senior Full-Stack Talent</span>
            </span>
          ) : (
            <span>
              Crafting High-Impact <br />
              <span className="font-serif italic text-white/90">Websites & Platforms</span>
            </span>
          )}
        </h3>

        <p className="text-xs text-[#A1A1AA] leading-relaxed max-w-md font-normal">
          {isAdmin
            ? 'Manage client specifications, inspect delivery milestones, analyze acquisition pipelines, and review system logs.'
            : 'Track custom website requests, communicate with lead architects, review staging builds, and control project deliverables.'}
        </p>
      </div>

      {/* Middle Interactive IDE / Terminal Mockup */}
      <div className="relative z-10 my-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="rounded bg-[#0B0B0B] border border-[#262626] shadow-2xl p-4 font-mono text-xs overflow-hidden"
        >
          {/* Terminal Titlebar */}
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#262626] text-[#71717A] text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#363636] inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#5D5D5D] inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#8D8D8D] inline-block" />
              <span className="ml-2 font-mono font-medium text-[#A1A1AA]">
                reliable-infotech-cloud :: workspace.config.ts
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-[#EEEEEE] bg-[#181818] px-2 py-0.5 rounded border border-[#262626] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-[#EEEEEE] animate-pulse" />
              <span>LIVE</span>
            </div>
          </div>

          {/* Code Body */}
          <div className="space-y-1.5 text-[11px] leading-relaxed select-none">
            <p className="text-[#71717A]">
              <span className="text-[#8D8D8D]">import</span> &#123;{' '}
              <span className="text-white font-semibold">defineWorkspace</span> &#125;{' '}
              <span className="text-[#8D8D8D]">from</span>{' '}
              <span className="text-[#C9C9C9]">&apos;@reliable-infotech/core&apos;</span>;
            </p>
            <p className="text-[#8D8D8D]">
              export default <span className="text-white font-semibold">defineWorkspace</span>(&#123;
            </p>
            <p className="pl-4 text-[#71717A]">
              <span className="text-[#A1A1AA]">platform</span>:{' '}
              <span className="text-[#EEEEEE]">&apos;Reliable Info Tech SaaS Portal&apos;</span>,
            </p>
            <p className="pl-4 text-[#71717A]">
              <span className="text-[#A1A1AA]">database</span>:{' '}
              <span className="text-[#EEEEEE]">&apos;MongoDB Atlas&apos;</span>,
            </p>
            <p className="pl-4 text-[#71717A]">
              <span className="text-[#A1A1AA]">security</span>: &#123;
            </p>
            <p className="pl-8 text-[#71717A]">
              <span className="text-[#C9C9C9]">tokens</span>:{' '}
              <span className="text-[#EEEEEE]">&apos;JWT (HS256 + ES256)&apos;</span>,
            </p>
            <p className="pl-8 text-[#71717A]">
              <span className="text-[#C9C9C9]">encryption</span>:{' '}
              <span className="text-[#EEEEEE]">&apos;Bcrypt + TLS 1.3&apos;</span>,
            </p>
            <p className="pl-8 text-[#71717A]">
              <span className="text-[#C9C9C9]">sessionPolicy</span>:{' '}
              <span className="text-[#EEEEEE]">&apos;HTTP-Only Secure&apos;</span>,
            </p>
            <p className="pl-4 text-[#71717A]">&#125;,</p>
            <p className="pl-4 text-[#71717A]">
              <span className="text-[#A1A1AA]">status</span>:{' '}
              <span className="text-white">&apos;Operational • Verified&apos;</span>,
            </p>
            <p className="text-[#8D8D8D]">&#125;);</p>
          </div>
        </motion.div>
      </div>

      {/* Bottom Feature Badges & Trust Metrics */}
      <div className="relative z-10 pt-4 border-t border-[#262626] space-y-3">
        <div className="grid grid-cols-3 gap-2">
          <div className="p-2.5 rounded bg-[#181818] border border-[#262626] text-center">
            <span className="text-sm font-bold text-white block font-mono">99.98%</span>
            <span className="text-[10px] text-[#8D8D8D]">Platform SLA</span>
          </div>
          <div className="p-2.5 rounded bg-[#181818] border border-[#262626] text-center">
            <span className="text-sm font-bold text-[#EEEEEE] block font-mono">48 Hours</span>
            <span className="text-[10px] text-[#8D8D8D]">First Milestone</span>
          </div>
          <div className="p-2.5 rounded bg-[#181818] border border-[#262626] text-center">
            <span className="text-sm font-bold text-[#C9C9C9] block font-mono">256-Bit</span>
            <span className="text-[10px] text-[#8D8D8D]">JWT Encryption</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#8D8D8D] pt-1 font-mono">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#EEEEEE]" />
            <span>Multi-tenant role authorization</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>MongoDB Atlas synchronized</span>
          </div>
        </div>
      </div>
    </div>
  );
};
