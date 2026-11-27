import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  ShoppingCart,
  Settings,
  PenTool,
  RefreshCw,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Zap,
  Clock,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Cpu,
  Layers,
  Check,
  Lightbulb,
  FileText,
  Rocket,
  ArrowUpRight,
} from 'lucide-react';
import { PublicNavbar } from '../components/landing/PublicNavbar';
import { Footer } from '../components/layout/Footer';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';

interface ServiceDetail {
  id: string;
  title: string;
  description: string;
  icon: any;
  iconBg: string;
  iconColor: string;
  visualType: 'web' | 'ecommerce' | 'software' | 'uiux' | 'redesign' | 'maintenance';
  deliverables: string[];
  techStack: string[];
}

export const ServicesPage: React.FC = () => {
  const [selectedService, setSelectedService] = useState<ServiceDetail | null>(null);

  const services: ServiceDetail[] = [
    {
      id: 'web-development',
      title: 'Web Development',
      description:
        'Custom websites and web applications built with modern technologies for performance and scalability.',
      icon: Code2,
      iconBg: 'bg-[#121212] border-[#363636]',
      iconColor: 'text-[#EEEEEE]',
      visualType: 'web',
      deliverables: [
        'Single Page & Multi-Page Web Applications',
        'SEO-optimized, server-rendered platforms',
        'Headless CMS & REST/GraphQL API integration',
        'Sub-second page loading & accessibility compliance',
      ],
      techStack: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS', 'MongoDB'],
    },
    {
      id: 'ecommerce-development',
      title: 'E-Commerce Development',
      description:
        'Powerful e-commerce solutions with secure payments, inventory management and seamless user experience.',
      icon: ShoppingCart,
      iconBg: 'bg-[#121212] border-[#363636]',
      iconColor: 'text-[#EEEEEE]',
      visualType: 'ecommerce',
      deliverables: [
        'Custom shopping cart & high-converting checkout funnels',
        'Stripe, PayPal, and multi-currency global gateways',
        'Inventory reservation & real-time stock alerts',
        'Comprehensive admin & analytics dashboard',
      ],
      techStack: ['Next.js', 'Stripe API', 'Node.js', 'PostgreSQL / MongoDB', 'Tailwind'],
    },
    {
      id: 'custom-software',
      title: 'Custom Software',
      description:
        'Tailored software solutions to solve your unique business challenges and automate your processes.',
      icon: Settings,
      iconBg: 'bg-[#121212] border-[#363636]',
      iconColor: 'text-[#EEEEEE]',
      visualType: 'software',
      deliverables: [
        'Bespoke internal workflow & CRM platforms',
        'Role-based access matrix (RBAC) & audit logs',
        'Automated telemetry & data visualization',
        'Third-party cloud & API synchronization',
      ],
      techStack: ['React', 'Node.js', 'Express', 'Redis', 'Docker'],
    },
    {
      id: 'uiux-design',
      title: 'UI/UX Design',
      description:
        'Beautiful and user-friendly designs that create memorable experiences and drive engagement.',
      icon: PenTool,
      iconBg: 'bg-[#121212] border-[#363636]',
      iconColor: 'text-[#EEEEEE]',
      visualType: 'uiux',
      deliverables: [
        'Wireframing & user flow journey mapping',
        'Interactive Figma prototypes with fluid micro-interactions',
        'Modern dark mode design systems & component libraries',
        'Usability testing & conversion rate optimization',
      ],
      techStack: ['Figma', 'Framer', 'Design Tokens', 'Tailwind', 'Storybook'],
    },
    {
      id: 'website-redesign',
      title: 'Website Redesign',
      description:
        'Modernize your existing website with a fresh look, better performance and improved user experience.',
      icon: RefreshCw,
      iconBg: 'bg-[#121212] border-[#363636]',
      iconColor: 'text-[#EEEEEE]',
      visualType: 'redesign',
      deliverables: [
        'Zero-downtime database & content migration',
        'Mobile-first responsive architecture overhaul',
        'Core Web Vitals & speed optimization (Score > 90)',
        'Modern obsidian design system & typography refresh',
      ],
      techStack: ['React', 'Next.js', 'Lighthouse Audit', 'Tailwind CSS'],
    },
    {
      id: 'maintenance-support',
      title: 'Maintenance & Support',
      description:
        'Keep your platform secure, updated and running smoothly with our ongoing support services.',
      icon: ShieldCheck,
      iconBg: 'bg-[#121212] border-[#363636]',
      iconColor: 'text-[#EEEEEE]',
      visualType: 'maintenance',
      deliverables: [
        '24/7 uptime & health telemetry monitoring',
        'Scheduled database backups & disaster recovery drills',
        'Security patch audits & vulnerability mitigation',
        'Dedicated SLA support & rapid feature iterations',
      ],
      techStack: ['Docker', 'AWS / Cloudflare', 'MongoDB Atlas', 'Datadog'],
    },
  ];

  // Process steps
  const processSteps = [
    {
      step: '01',
      title: 'Idea',
      icon: Lightbulb,
      description: 'We understand your vision and goals.',
      color: 'text-[#EEEEEE]',
    },
    {
      step: '02',
      title: 'Requirements',
      icon: FileText,
      description: 'Gather detailed requirements.',
      color: 'text-[#EEEEEE]',
    },
    {
      step: '03',
      title: 'Design',
      icon: PenTool,
      description: 'Create wireframes and UI/UX designs.',
      color: 'text-[#C9C9C9]',
    },
    {
      step: '04',
      title: 'Development',
      icon: Code2,
      description: 'Build your solution with clean code.',
      color: 'text-[#EEEEEE]',
    },
    {
      step: '05',
      title: 'Testing',
      icon: CheckCircle2,
      description: 'Ensure quality and performance.',
      color: 'text-[#C9C9C9]',
    },
    {
      step: '06',
      title: 'Launch',
      icon: Rocket,
      description: 'Deploy and support your product.',
      color: 'text-white',
    },
  ];

  // Tech items
  const technologies = [
    { name: 'React', iconText: 'R' },
    { name: 'Node.js', iconText: 'JS' },
    { name: 'Express', iconText: 'ex' },
    { name: 'MongoDB', iconText: 'DB' },
    { name: 'TypeScript', iconText: 'TS' },
    { name: 'Git', iconText: 'git' },
    { name: 'Docker', iconText: 'DK' },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#EEEEEE]">
      <PublicNavbar />

      <main className="space-y-20 py-10 md:py-14">
        
        {/* ========================================================================= */}
        {/* 1. HERO SECTION (Our Services)                                            */}
        {/* ========================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="nf-frame nf-frame-hover relative overflow-hidden rounded bg-[#121212] border border-[#262626] p-6 sm:p-10 shadow-xl">
            <span className="nf-c nf-c-tl" />
            <span className="nf-c nf-c-tr" />
            <span className="nf-c nf-c-bl" />
            <span className="nf-c nf-c-br" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">
              {/* Left Column: Heading, Subtitle, 3 Badges */}
              <div className="lg:col-span-7 space-y-6 text-left">
                {/* Top Pill Tag */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded text-[11px] font-mono tracking-wider text-[#A1A1AA] bg-[#181818] border border-[#262626]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-ping" />
                  <span>PLATFORM · SERVICES & CAPABILITIES</span>
                </div>

                {/* Main Headline */}
                <div className="py-2.5 px-3 -mx-3 border-y border-[#262626] bg-gradient-to-r from-[#181818] via-[#141414] to-transparent">
                  <h1 className="text-3xl sm:text-5xl font-medium tracking-tight text-white leading-tight">
                    <span>We Build Digital Solutions for </span>
                    <span className="font-serif italic text-white/90">Your Growth</span>
                  </h1>
                </div>

                {/* Subtitle */}
                <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed max-w-xl font-normal">
                  From high-speed web apps to scalable digital platforms, we provide end-to-end digital engineering to help businesses turn ambitious ideas into reality.
                </p>

                {/* 3 Key Trust Badges */}
                <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl">
                  {/* Badge 1 */}
                  <div className="p-3.5 rounded bg-[#181818] border border-[#262626] flex items-center gap-3">
                    <div className="w-8 h-8 rounded border border-[#363636] bg-[#1E1E1E] text-[#EEEEEE] flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#EEEEEE] leading-tight">Modern Tech</h4>
                      <p className="text-[10px] font-mono text-[#71717A] mt-0.5">Sub-second speeds</p>
                    </div>
                  </div>

                  {/* Badge 2 */}
                  <div className="p-3.5 rounded bg-[#181818] border border-[#262626] flex items-center gap-3">
                    <div className="w-8 h-8 rounded border border-[#363636] bg-[#1E1E1E] text-[#EEEEEE] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#EEEEEE] leading-tight">Enterprise SLA</h4>
                      <p className="text-[10px] font-mono text-[#71717A] mt-0.5">High availability</p>
                    </div>
                  </div>

                  {/* Badge 3 */}
                  <div className="p-3.5 rounded bg-[#181818] border border-[#262626] flex items-center gap-3">
                    <div className="w-8 h-8 rounded border border-[#363636] bg-[#1E1E1E] text-[#EEEEEE] flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#EEEEEE] leading-tight">Fast Delivery</h4>
                      <p className="text-[10px] font-mono text-[#71717A] mt-0.5">Rapid sprints</p>
                    </div>
                  </div>
                </div>
              </div>

            {/* Right Column: Monochrome Laptop, Phone, and Floating Badges */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="relative w-full max-w-[420px] h-[300px] flex items-center justify-center">

                {/* Floating Badge 1: React (Top Left) */}
                <div className="absolute top-2 left-1 sm:left-6 z-20 animate-float">
                  <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded bg-[#181818] border border-[#363636] text-[#EEEEEE] text-xs font-mono font-bold shadow-lg">
                    <span>[R]</span>
                    <span>React</span>
                  </div>
                </div>

                {/* Floating Badge 2: Node.js (Top Right) */}
                <div className="absolute top-0 right-2 sm:right-10 z-20 animate-float-delayed">
                  <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded bg-[#181818] border border-[#363636] text-[#EEEEEE] text-xs font-mono font-bold shadow-lg">
                    <span className="w-2 h-2 rounded-full bg-[#EEEEEE] animate-pulse" />
                    <span>Node.js</span>
                  </div>
                </div>

                {/* Floating Badge 3: MongoDB (Right) */}
                <div className="absolute top-16 sm:top-20 right-0 sm:-right-2 z-20 animate-float">
                  <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded bg-[#181818] border border-[#363636] text-[#C9C9C9] text-xs font-mono font-semibold shadow-lg">
                    <span>DB</span>
                    <span>MongoDB</span>
                  </div>
                </div>

                {/* Floating "Build Your Dream Project" Card */}
                <div className="absolute bottom-24 -left-4 z-20 animate-float-slow hidden sm:block">
                  <div className="px-3.5 py-2 rounded bg-[#181818] border border-[#363636] text-xs font-mono text-[#A1A1AA] shadow-xl">
                    <p className="text-[10px] text-[#71717A] font-normal">Build</p>
                    <p className="text-xs text-white font-sans font-semibold">Your Dream Project</p>
                  </div>
                </div>

                {/* Central 3D Laptop Mockup */}
                <div className="relative z-10 w-[250px] sm:w-[320px] max-w-full">
                  <div className="rounded-t-xl bg-[#181818] border-2 border-[#363636] p-2 shadow-2xl">
                    <div className="rounded bg-[#0B0B0B] p-2.5 font-mono text-[9px] text-[#C9C9C9] space-y-1 overflow-hidden">
                      <div className="flex items-center gap-1.5 pb-1 border-b border-[#262626] text-[#71717A] text-[8px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#363636]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#5D5D5D]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8D8D8D]" />
                        <span className="ml-1 text-[#A1A1AA]">Solutions.tsx</span>
                      </div>
                      <p className="text-[#EEEEEE]">const deploy = () =&gt; &#123;</p>
                      <p className="text-[#A1A1AA] pl-2">return &lt;DigitalGrowth /&gt;;</p>
                      <p className="text-[#EEEEEE]">&#125;;</p>
                    </div>
                  </div>
                  <div className="h-3 bg-[#262626] rounded-b-md shadow-lg" />
                </div>

                {/* Smartphone Mockup */}
                <div className="absolute right-0 sm:right-4 bottom-2 z-30 w-16 h-32 sm:w-20 sm:h-40 rounded-xl bg-[#181818] border-2 border-[#363636] p-1 shadow-2xl animate-float-delayed">
                  <div className="w-full h-full rounded bg-[#0B0B0B] p-1 flex flex-col justify-between">
                    <div className="w-6 h-1 rounded-full bg-[#262626] mx-auto" />
                    <div className="space-y-1 my-auto">
                      <div className="h-2 bg-white/30 rounded" />
                      <div className="h-2 bg-white/20 rounded" />
                      <div className="h-2 bg-white/10 rounded" />
                    </div>
                    <div className="w-6 h-0.5 rounded-full bg-white/20 mx-auto" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

        {/* ========================================================================= */}
        {/* 2. SECTION: WHAT WE OFFER — OUR SERVICES (6 Rich Detailed Cards)         */}
        {/* ========================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="space-y-2 text-left mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#181818] border border-[#262626]">
              <span className="text-xs font-mono text-[#A1A1AA]">WHAT WE OFFER</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-normal text-[#EEEEEE] tracking-tight">
              <span>Our </span>
              <span className="font-serif italic text-[#C9C9C9]">Services</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#8D8D8D] max-w-xl leading-relaxed">
              We provide a wide range of digital services to help your business scale, innovate and succeed in the online world.
            </p>
          </div>

          {/* 6 Rich Service Cards Grid (3 Columns Desktop, 2 Tablet, 1 Mobile) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedService(s)}
                  className="nf-frame nf-frame-hover rounded bg-[#181818] hover:bg-[#1C1C1C] border border-[#262626] hover:border-[#363636] p-6 flex flex-col justify-between transition-colors group shadow-md cursor-pointer text-left relative"
                >
                  <span className="nf-c nf-c-tl" />
                  <span className="nf-c nf-c-tr" />
                  <span className="nf-c nf-c-bl" />
                  <span className="nf-c nf-c-br" />

                  <div className="space-y-4">
                    {/* Top Row: Service Icon (Left) + Graphic/Illustration Box (Right) */}
                    <div className="flex items-start justify-between gap-4">
                      {/* Icon */}
                      <div
                        className={`w-12 h-12 rounded ${s.iconBg} border flex items-center justify-center ${s.iconColor} transition-transform duration-300 group-hover:scale-110 shadow-sm`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>

                      {/* Service Illustration Preview Box */}
                      <div className="w-28 h-[72px] rounded bg-[#121212] border border-[#262626] p-1.5 flex flex-col justify-between overflow-hidden shadow-inner">
                        {s.visualType === 'web' && (
                          <div className="w-full h-full rounded bg-[#0B0B0B] p-1 flex flex-col justify-between">
                            <div className="flex items-center gap-1">
                              <span className="w-1 h-1 rounded-full bg-[#363636]" />
                              <span className="w-1 h-1 rounded-full bg-[#8D8D8D]" />
                              <div className="h-1 w-10 bg-white/10 rounded ml-1" />
                            </div>
                            <div className="h-7 w-full bg-[#181818] border border-[#262626] rounded flex items-center justify-center text-[7px] text-[#EEEEEE] font-mono">
                              &lt;Web /&gt;
                            </div>
                          </div>
                        )}

                        {s.visualType === 'ecommerce' && (
                          <div className="w-full h-full rounded bg-[#0B0B0B] p-1 flex items-center justify-center">
                            <div className="w-10 h-10 rounded bg-[#181818] border border-[#363636] flex items-center justify-center text-[#EEEEEE]">
                              <ShoppingCart className="w-5 h-5" />
                            </div>
                          </div>
                        )}

                        {s.visualType === 'software' && (
                          <div className="w-full h-full rounded bg-[#0B0B0B] p-1 space-y-1">
                            <div className="h-2 w-full bg-white/15 rounded" />
                            <div className="h-2 w-3/4 bg-white/25 rounded" />
                            <div className="h-2 w-1/2 bg-white/15 rounded" />
                          </div>
                        )}

                        {s.visualType === 'uiux' && (
                          <div className="w-full h-full rounded bg-[#0B0B0B] p-1 flex items-center justify-between gap-1">
                            <div className="w-8 h-full rounded bg-[#181818] border border-[#363636]" />
                            <div className="flex-1 h-full rounded bg-[#262626] border border-[#363636]" />
                          </div>
                        )}

                        {s.visualType === 'redesign' && (
                          <div className="w-full h-full rounded bg-[#0B0B0B] p-1 flex items-center justify-between text-[8px] font-mono">
                            <span className="text-[#71717A]">Before</span>
                            <span className="text-[#A1A1AA]">→</span>
                            <span className="text-[#EEEEEE] font-bold">After</span>
                          </div>
                        )}

                        {s.visualType === 'maintenance' && (
                          <div className="w-full h-full rounded bg-[#0B0B0B] p-1 flex items-center justify-center">
                            <div className="w-9 h-9 rounded-full bg-[#181818] border border-[#363636] flex items-center justify-center text-[#EEEEEE]">
                              <ShieldCheck className="w-5 h-5" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Service Title */}
                    <h3 className="text-lg font-semibold text-white transition-colors">
                      {s.title}
                    </h3>

                    {/* Service Description */}
                    <p className="text-xs text-[#8D8D8D] leading-relaxed line-clamp-3">
                      {s.description}
                    </p>
                  </div>

                  {/* Bottom Row: Learn More link & Circular arrow button */}
                  <div className="pt-5 mt-4 border-t border-[#262626] flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-[#C9C9C9] group-hover:text-white transition-colors">
                      <span>Learn More</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>

                    <div className="w-8 h-8 rounded-full bg-[#121212] border border-[#262626] group-hover:bg-[#EEEEEE] group-hover:text-[#121212] flex items-center justify-center text-[#8D8D8D] transition-all duration-200">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3. SECTION: HOW WE WORK (Our Process)                                     */}
        {/* ========================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative overflow-hidden">
          <div className="space-y-6 text-left mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#181818] border border-[#262626]">
              <span className="text-xs font-mono text-[#A1A1AA]">OUR PROCESS</span>
            </div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl sm:text-4xl font-normal text-[#EEEEEE] tracking-tight">
                  How We <span className="font-serif italic text-[#C9C9C9]">Work</span>
                </h2>
                <p className="text-xs sm:text-sm text-[#8D8D8D] max-w-xl leading-relaxed mt-1">
                  Our streamlined development process ensures your project is delivered on time, with high quality and complete transparency.
                </p>
              </div>

              <Link to="/request">
                <Button
                  variant="primary"
                  size="md"
                  className="px-6"
                >
                  <span>Start Your Project</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* 6 Connected Steps Horizontal Pipeline */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 relative">
            {processSteps.map((s, idx) => {
              const Icon = s.icon;
              const isLast = idx === processSteps.length - 1;

              return (
                <div
                  key={s.step}
                  className="flex flex-col items-center text-center group relative"
                >
                  {/* Step Circular Node */}
                  <div className="relative">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#121212] border border-[#262626] group-hover:border-[#EEEEEE] flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110">
                      <Icon className={`w-6 h-6 ${s.color} transition-transform group-hover:scale-105`} />
                    </div>

                    {/* Connecting Arrow for Desktop */}
                    {!isLast && (
                      <div className="hidden lg:flex items-center justify-center absolute -right-6 top-1/2 -translate-y-1/2 text-[#5D5D5D] z-10">
                        <ArrowRight className="w-4 h-4 opacity-60 group-hover:text-white group-hover:opacity-100 transition-colors" />
                      </div>
                    )}
                  </div>

                  {/* Step Title */}
                  <div className="mt-4 space-y-1">
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="text-xs font-bold text-[#8D8D8D] font-mono">
                        {s.step}
                      </span>
                      <h3 className="text-sm font-semibold text-white transition-colors">
                        {s.title}
                      </h3>
                    </div>
                    <p className="text-xs text-[#8D8D8D] leading-relaxed max-w-[150px] mx-auto">
                      {s.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 4. SECTION: TECHNOLOGIES WE USE (Ribbon + Terminal Code Card)             */}
        {/* ========================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-1.5 text-left mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#181818] border border-[#262626]">
              <span className="text-xs font-mono text-[#A1A1AA]">TECHNOLOGIES</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-normal text-[#EEEEEE] tracking-tight">
              Technologies We Use
            </h2>
            <p className="text-xs sm:text-sm text-[#8D8D8D] max-w-xl leading-relaxed">
              We work with the latest technologies to build high-quality solutions.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Tech Badges Row (col-span-8) */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
              {technologies.map((t, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center justify-center p-3 sm:p-4 rounded bg-[#121212] hover:bg-[#181818] border border-[#262626] hover:border-[#363636] transition-all duration-300 hover:-translate-y-1 group shadow-sm"
                >
                  <span className="text-base font-mono font-bold text-[#EEEEEE] mb-1.5 px-2 py-0.5 rounded bg-[#181818] border border-[#262626]">{t.iconText}</span>
                  <span className="text-xs font-semibold text-[#C9C9C9] group-hover:text-white transition-colors truncate">
                    {t.name}
                  </span>
                </div>
              ))}
            </div>

            {/* Monochrome Terminal Code Card (col-span-4) */}
            <div className="lg:col-span-4 p-5 rounded bg-[#121212] border border-[#262626] shadow-2xl relative overflow-hidden text-left flex items-center justify-between">
              <div className="space-y-1 font-mono text-xs sm:text-sm">
                <p className="text-white font-bold">// Build</p>
                <p className="text-[#C9C9C9] font-bold">// Innovate</p>
                <p className="text-[#8D8D8D] font-bold">// Grow</p>
              </div>

              <div className="w-14 h-14 rounded bg-[#181818] border border-[#363636] flex items-center justify-center animate-float">
                <Sparkles className="w-7 h-7 text-[#EEEEEE]" />
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 5. BANNER: HAVE AN IDEA? LET'S BUILD IT TOGETHER                          */}
        {/* ========================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="nf-frame relative">
          <span className="nf-c nf-c-tl" />
          <span className="nf-c nf-c-tr" />
          <span className="nf-c nf-c-bl" />
          <span className="nf-c nf-c-br" />
          <div className="rounded bg-[#181818] border border-[#363636] p-8 sm:p-12 relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-8 text-left">
            
            {/* Left Content */}
            <div className="space-y-3 max-w-xl relative z-10">
              <span className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA] block">
                Ready to Get Started?
              </span>
              <h2 className="text-2xl sm:text-4xl font-normal text-white tracking-tight">
                Have an idea? Let&apos;s <span className="font-serif italic text-[#C9C9C9]">build it together.</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#8D8D8D] leading-relaxed font-normal">
                Tell us about your project and our team will get back to you within 24 hours.
              </p>
              <div className="pt-2">
                <Link
                  to="/request"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded text-sm font-semibold text-[#121212] bg-[#EEEEEE] hover:bg-white shadow-sm transition-all duration-200 hover:scale-[1.02] active:scale-95"
                >
                  <span>Request a Custom Website</span>
                  <ArrowRight className="w-4 h-4 text-[#121212]" />
                </Link>
              </div>
            </div>

            {/* Right Graphic: Laptop, Phone, and Hand-drawn Arrow Message */}
            <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
              {/* Mini Laptop & Phone Graphics */}
              <div className="relative w-44 h-24 flex items-center justify-center">
                <div className="w-32 h-20 rounded-t-lg bg-[#121212] border border-[#363636] p-1 shadow-lg">
                  <div className="w-full h-full bg-[#0B0B0B] rounded p-1 font-mono text-[7px] text-[#EEEEEE] flex items-center justify-center">
                    &lt;Reliable Info Tech /&gt;
                  </div>
                </div>
                <div className="absolute -right-2 bottom-0 w-10 h-[72px] rounded-lg bg-[#181818] border border-[#363636] p-0.5 shadow-md">
                  <div className="w-full h-full bg-[#0B0B0B] rounded flex items-center justify-center text-[5px] text-[#C9C9C9]">
                    App
                  </div>
                </div>
              </div>

              <div className="text-xs font-mono text-[#A1A1AA] text-center sm:text-left space-y-0.5">
                <p>Your Idea</p>
                <p>Our Code</p>
                <p className="font-bold text-white">Great Result</p>
              </div>
            </div>

          </div>
          </div>
        </section>

      </main>

      {/* Service Detail Inspection Modal */}
      <Modal
        isOpen={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        title={selectedService?.title || 'Service Overview'}
      >
        {selectedService && (
          <div className="space-y-4 text-left text-xs">
            <div className="p-4 rounded bg-[#181818] border border-[#262626] space-y-2">
              <h4 className="text-base font-bold text-white">{selectedService.title}</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                {selectedService.description}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-mono text-[#8D8D8D] uppercase tracking-wider">
                Key Deliverables & Specifications
              </p>
              <div className="space-y-1.5">
                {selectedService.deliverables.map((deliv, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[#C9C9C9]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#EEEEEE] shrink-0" />
                    <span>{deliv}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#262626]">
              <p className="text-[11px] font-mono text-[#8D8D8D] uppercase tracking-wider">
                Technology Architecture
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedService.techStack.map((tech, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] px-2.5 py-1 rounded bg-[#181818] text-[#EEEEEE] border border-[#363636] font-mono font-medium"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#262626] flex items-center justify-between gap-3">
              <Link to={`/request?service=${selectedService.id}`} className="flex-1">
                <Button variant="primary" size="sm" className="w-full">
                  <span>Request Quote For This Service</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              </Link>
              <Button variant="secondary" size="sm" onClick={() => setSelectedService(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default ServicesPage;
