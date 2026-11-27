import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import { BrandLoader } from '../components/common/BrandLoader';
import { User } from '../types';

export const OAuthCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { completeOAuthSession, loginWithGoogleToken } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const routeAuthenticatedUser = (authedUser: User) => {
      if (!active) return;

      const rawNext = searchParams.get('next') || '';
      const safeNext =
        rawNext.startsWith('/') && !rawNext.startsWith('//') && !rawNext.startsWith('/api')
          ? rawNext
          : '';

      if (authedUser.role === 'ADMIN' || authedUser.role === 'TEAM_MEMBER') {
        navigate(safeNext && safeNext.startsWith('/admin') ? safeNext : '/admin', {
          replace: true,
        });
        return;
      }

      navigate(safeNext && !safeNext.startsWith('/admin') ? safeNext : '/dashboard', {
        replace: true,
      });
    };

    const handleCallback = async () => {
      try {
        const providerError = searchParams.get('error_description') || searchParams.get('error');
        if (providerError) {
          throw new Error(providerError);
        }

        const provider = searchParams.get('provider');

        if (provider !== 'google' && (provider === 'supabase' || isSupabaseConfigured())) {
          const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
          if (sessionErr) throw sessionErr;

          if (sessionData?.session?.access_token) {
            const authedUser = await loginWithGoogleToken({
              supabaseAccessToken: sessionData.session.access_token,
            });
            routeAuthenticatedUser(authedUser);
            return;
          }
        }

        const authedUser = await completeOAuthSession();
        routeAuthenticatedUser(authedUser);
      } catch (err: any) {
        if (!active) return;
        setErrorMessage(
          err?.message || 'Unable to verify your Google sign-in session. Please try again.'
        );
      }
    };

    handleCallback();

    return () => {
      active = false;
    };
  }, [completeOAuthSession, loginWithGoogleToken, navigate, searchParams]);

  if (!errorMessage) {
    return <BrandLoader message="Finalizing your Google authentication & workspace session..." />;
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#EEEEEE] flex items-center justify-center px-4 py-12">
      <div className="nf-frame relative max-w-md w-full">
        <span className="nf-c nf-c-tl" />
        <span className="nf-c nf-c-tr" />
        <span className="nf-c nf-c-bl" />
        <span className="nf-c nf-c-br" />

        <div className="bg-[#121212] border border-[#262626] rounded p-6 sm:p-8 text-center space-y-5 shadow-2xl">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-semibold text-white tracking-tight">
              Google Authentication Incomplete
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">{errorMessage}</p>
          </div>

          <div className="p-3 rounded bg-[#181818] border border-[#262626] flex items-center justify-center gap-2 text-[11px] font-mono text-[#8D8D8D]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#EEEEEE]" />
            <span>No partial session was created</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Link
              to="/login"
              className="flex-1 py-2.5 px-4 rounded bg-[#EEEEEE] hover:bg-white text-[#121212] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
            <Link
              to="/register"
              className="flex-1 py-2.5 px-4 rounded bg-[#181818] hover:bg-[#222222] text-[#EEEEEE] border border-[#262626] text-xs font-medium inline-flex items-center justify-center transition-colors"
            >
              <span>Create Account</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OAuthCallbackPage;
