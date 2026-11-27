import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { BrandLoader } from '../components/common/BrandLoader';
import {
  DEFAULT_GOOGLE_CLIENT_ID,
  fetchGoogleAuthCapabilities,
  loadGoogleIdentityScript,
} from '../utils/googleAuthClient';

export const isAllowedBrokerTargetOrigin = (candidate: string): boolean => {
  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    if (parsed.protocol !== 'https:') return false;
    if (parsed.origin === window.location.origin) return true;
    // Allow only Reliable InfoTech Vercel preview/production subdomains
    return /^reliable-infotech(?:-[a-z0-9-]+)*\.vercel\.app$/i.test(parsed.hostname);
  } catch {
    return false;
  }
};

export const OAuthBrokerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [statusMsg, setStatusMsg] = useState('Connecting to Google account chooser...');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const targetOrigin = searchParams.get('targetOrigin') || '';
    const opener = window.opener as Window | null;

    if (!opener || !isAllowedBrokerTargetOrigin(targetOrigin)) {
      setErrorMsg('Invalid or untrusted OAuth relay origin.');
      return;
    }

    let cancelled = false;

    const launch = async () => {
      try {
        const caps = await fetchGoogleAuthCapabilities();
        await loadGoogleIdentityScript();
        if (cancelled) return;

        const oauth2 = window.google?.accounts?.oauth2;
        if (!oauth2) {
          throw new Error('Google Sign-In SDK did not initialize.');
        }

        setStatusMsg('Waiting for Google account selection...');
        const tokenClient = oauth2.initTokenClient({
          client_id: caps.clientId || DEFAULT_GOOGLE_CLIENT_ID,
          scope: 'openid email profile',
          prompt: 'select_account',
          callback: (resp) => {
            if (resp.error || !resp.access_token) {
              opener.postMessage(
                {
                  type: 'ri_google_oauth_error',
                  error: resp.error_description || resp.error || 'Google authentication failed.',
                },
                targetOrigin
              );
              window.close();
              return;
            }
            opener.postMessage(
              { type: 'ri_google_oauth_token', accessToken: resp.access_token },
              targetOrigin
            );
            window.close();
          },
          error_callback: (err) => {
            opener.postMessage(
              {
                type: 'ri_google_oauth_error',
                error:
                  err?.type === 'popup_closed'
                    ? 'cancelled'
                    : 'Google Sign-In popup could not open cleanly.',
              },
              targetOrigin
            );
            window.close();
          },
        });

        tokenClient.requestAccessToken({ prompt: 'select_account' });
      } catch (err: any) {
        if (cancelled) return;
        const msg = err?.message || 'Unable to start Google Sign-In.';
        setErrorMsg(msg);
        opener.postMessage({ type: 'ri_google_oauth_error', error: msg }, targetOrigin);
      }
    };

    void launch();
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  if (!errorMsg) {
    return <BrandLoader message={statusMsg} />;
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#EEEEEE] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#121212] border border-[#262626] rounded-2xl p-6 text-center space-y-4">
        <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h1 className="text-lg font-semibold text-white">Google Sign-In Interrupted</h1>
        <p className="text-xs text-[#A1A1AA] leading-relaxed">{errorMsg}</p>
        <div className="p-2.5 rounded bg-[#181818] border border-[#262626] flex items-center justify-center gap-2 text-[11px] font-mono text-[#8D8D8D]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#EEEEEE]" />
          <span>Origin checked strictly</span>
        </div>
        <button
          type="button"
          onClick={() => window.close()}
          className="w-full py-2.5 px-4 rounded-xl bg-[#EEEEEE] text-[#121212] text-xs font-bold"
        >
          Close Window
        </button>
      </div>
    </div>
  );
};

export default OAuthBrokerPage;
