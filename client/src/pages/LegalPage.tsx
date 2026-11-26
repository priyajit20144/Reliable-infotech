import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, FileText, ArrowLeft } from 'lucide-react';
import { PublicNavbar } from '../components/landing/PublicNavbar';
import { Footer } from '../components/layout/Footer';

interface LegalPageProps {
  type: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ type }) => {
  const isPrivacy = type === 'privacy';

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#EEEEEE] flex flex-col">
      <PublicNavbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16 space-y-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-[#8D8D8D] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>

        <div className="nf-frame bg-[#121212] border border-[#262626] rounded p-6 sm:p-10 space-y-6">
          <span className="nf-c nf-c-tl" />
          <span className="nf-c nf-c-tr" />
          <span className="nf-c nf-c-bl" />
          <span className="nf-c nf-c-br" />

          <div className="flex items-center gap-3 pb-4 border-b border-[#262626]">
            <div className="w-10 h-10 rounded bg-[#181818] border border-[#363636] flex items-center justify-center text-[#EEEEEE]">
              {isPrivacy ? <Shield className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
              </h1>
              <p className="text-xs font-mono text-[#8D8D8D] mt-0.5">
                Reliable InfoTech · Effective 2026
              </p>
            </div>
          </div>

          {isPrivacy ? (
            <div className="space-y-4 text-xs sm:text-sm text-[#C9C9C9] leading-relaxed">
              <p>
                Reliable InfoTech respects client confidentiality across all custom architecture inquiries, project scoping documents, and direct support channels.
              </p>
              <h2 className="text-sm font-semibold text-white pt-2">1. Information Collected</h2>
              <p className="text-[#A1A1AA]">
                We collect only information you submit through account registration, custom website request forms, and direct consultation messages (name, email, phone, project scope, and attachments).
              </p>
              <h2 className="text-sm font-semibold text-white pt-2">2. Real-Time Messaging & Security</h2>
              <p className="text-[#A1A1AA]">
                Authenticated messages and project status updates transmitted over our WebSocket gateway are scoped strictly to authorized client and Reliable InfoTech team accounts.
              </p>
              <h2 className="text-sm font-semibold text-white pt-2">3. Contact</h2>
              <p className="text-[#A1A1AA]">
                For data export or removal requests, reach out via our{' '}
                <Link to="/contact" className="text-white underline">
                  Contact page
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-xs sm:text-sm text-[#C9C9C9] leading-relaxed">
              <p>
                By using Reliable InfoTech’s digital showcase, custom request intake, and client workspace, you agree to the project delivery terms outlined below.
              </p>
              <h2 className="text-sm font-semibold text-white pt-2">1. Scope & Estimates</h2>
              <p className="text-[#A1A1AA]">
                Submitted project briefs receive formal technical scoping, milestone schedules, and fixed quotation proposals before build sprints begin.
              </p>
              <h2 className="text-sm font-semibold text-white pt-2">2. Intellectual Property</h2>
              <p className="text-[#A1A1AA]">
                Upon final milestone settlement, bespoke source code, deployment configurations, and design assets created for your project transfer exclusively to your organization.
              </p>
              <h2 className="text-sm font-semibold text-white pt-2">3. Support & SLA</h2>
              <p className="text-[#A1A1AA]">
                Active sprint clients receive real-time milestone tracking and direct engineering support through the portal dashboard.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};
