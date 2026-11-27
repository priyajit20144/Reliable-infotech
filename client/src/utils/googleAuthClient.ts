import { authService } from '../services/authService';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import { User } from '../types';

export const DEFAULT_GOOGLE_CLIENT_ID =
  '268292534206-5a26e9ivesnat2g7hk7p386rh6gcf6vk.apps.googleusercontent.com';

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            prompt?: string;
            callback: (response: {
              access_token?: string;
              error?: string;
              error_description?: string;
            }) => void;
            error_callback?: (error: { type?: string; message?: string }) => void;
          }) => {
            requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
          };
        };
      };
    };
  }
}

export interface GoogleConfigState {
  configured: boolean;
  oauthRedirectReady: boolean;
  gisReady: boolean;
  clientId: string;
  supabaseReady: boolean;
}

let scriptLoadPromise: Promise<void> | null = null;
let cachedCapabilities: GoogleConfigState | null = null;
let preparePromise: Promise<GoogleConfigState> | null = null;

const getEnvClientId = (): string => {
  const raw = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  if (!raw || raw.includes('your_google_') || raw.includes('<')) {
    return DEFAULT_GOOGLE_CLIENT_ID;
  }
  return raw;
};

/**
 * Loads Google Identity Services client SDK on demand.
 */
export const loadGoogleIdentityScript = (): Promise<void> => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In requires a browser environment.'));
  }

  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }

  if (!scriptLoadPromise) {
    scriptLoadPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://accounts.google.com/gsi/client"]'
      );
      if (existing) {
        if (window.google?.accounts?.oauth2) {
          resolve();
          return;
        }
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener(
          'error',
          () => {
            scriptLoadPromise = null;
            reject(new Error('Failed to load Google Sign-In script.'));
          },
          { once: true }
        );
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptLoadPromise = null;
        reject(new Error('Unable to connect to Google Identity Services. Please check your network.'));
      };
      document.head.appendChild(script);
    });
  }

  return scriptLoadPromise;
};

/**
 * Queries server capabilities and merges with client-side Vite env & public Client ID fallback.
 */
export const fetchGoogleAuthCapabilities = async (): Promise<GoogleConfigState> => {
  const envClientId = getEnvClientId();
  const supabaseReady = isSupabaseConfigured();

  try {
    const res = await authService.getGoogleConfig();
    if (res?.success && res.data) {
      const clientId = res.data.clientId || envClientId;
      const merged: GoogleConfigState = {
        configured: Boolean(res.data.configured || clientId || supabaseReady),
        oauthRedirectReady: Boolean(res.data.oauthRedirectReady),
        gisReady: Boolean(clientId),
        clientId,
        supabaseReady,
      };
      cachedCapabilities = merged;
      return merged;
    }
  } catch {
    // Fall back gracefully when offline or proxy restarting
  }

  const fallback: GoogleConfigState = {
    configured: Boolean(envClientId || supabaseReady),
    oauthRedirectReady: false,
    gisReady: Boolean(envClientId),
    clientId: envClientId,
    supabaseReady,
  };
  cachedCapabilities = fallback;
  return fallback;
};

/**
 * Preloads backend OAuth capabilities and the Google Identity SDK on page mount so
 * clicking Continue with Google opens Google's account chooser synchronously without
 * tripping browser popup blockers.
 */
export const prepareGoogleAuth = async (): Promise<GoogleConfigState> => {
  if (!preparePromise) {
    preparePromise = (async () => {
      const caps = await fetchGoogleAuthCapabilities();
      if (!caps.oauthRedirectReady && caps.gisReady && caps.clientId) {
        loadGoogleIdentityScript().catch(() => {});
      }
      return caps;
    })();
  }
  return preparePromise;
};

const runGisPopupFlow = (params: {
  clientId: string;
  loginWithGoogleToken: (payload: {
    credential?: string;
    accessToken?: string;
    supabaseAccessToken?: string;
  }) => Promise<User>;
  onAuthenticated: (user: User) => void;
  onError: (message: string) => void;
}): Promise<void> => {
  const oauth2 = window.google?.accounts?.oauth2;
  if (!oauth2) {
    params.onError('Google Sign-In SDK did not initialize properly. Please try again.');
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const tokenClient = oauth2.initTokenClient({
      client_id: params.clientId,
      scope: 'openid email profile',
      prompt: 'select_account',
      callback: async (resp) => {
        if (resp.error || !resp.access_token) {
          if (resp.error !== 'access_denied') {
            params.onError(resp.error_description || 'Google authentication did not complete.');
          }
          resolve();
          return;
        }

        try {
          const authenticatedUser = await params.loginWithGoogleToken({
            accessToken: resp.access_token,
          });
          params.onAuthenticated(authenticatedUser);
        } catch (err: any) {
          params.onError(err?.message || 'Google account verification failed.');
        } finally {
          resolve();
        }
      },
      error_callback: (err) => {
        if (err?.type === 'popup_closed') {
          resolve();
          return;
        }
        params.onError(
          err?.type === 'popup_failed_to_open'
            ? 'Google sign-in popup was blocked by your browser. Please allow popups for this site and try again.'
            : 'Google sign-in window could not complete.'
        );
        resolve();
      },
    });

    // Called synchronously when GIS is preloaded so user gesture stays intact
    tokenClient.requestAccessToken({ prompt: 'select_account' });
  });
};

/**
 * Launches the appropriate Google Sign-In flow:
 * 1. Server OAuth 2.0 Authorization Code + PKCE redirect (when GOOGLE_CLIENT_SECRET is set)
 * 2. Google Identity Services OAuth2 popup (synchronously when GIS SDK is warm)
 * 3. Supabase Google OAuth (when configured via Supabase)
 */
export const triggerGoogleAuthentication = async (params: {
  nextPath?: string;
  loginWithGoogleToken: (payload: {
    credential?: string;
    accessToken?: string;
    supabaseAccessToken?: string;
  }) => Promise<User>;
  onAuthenticated: (user: User) => void;
  onUnavailable: (message: string) => void;
  onError: (message: string) => void;
}): Promise<void> => {
  // Fast synchronous path: keeps browser click gesture intact for GIS popup
  if (
    cachedCapabilities &&
    !cachedCapabilities.oauthRedirectReady &&
    cachedCapabilities.gisReady &&
    cachedCapabilities.clientId &&
    window.google?.accounts?.oauth2
  ) {
    return runGisPopupFlow({
      clientId: cachedCapabilities.clientId,
      loginWithGoogleToken: params.loginWithGoogleToken,
      onAuthenticated: params.onAuthenticated,
      onError: params.onError,
    });
  }

  const capabilities = cachedCapabilities || (await fetchGoogleAuthCapabilities());

  // 1. Server-side OAuth 2.0 Authorization Code + PKCE Flow
  if (capabilities.oauthRedirectReady) {
    const query =
      params.nextPath && params.nextPath.startsWith('/') && !params.nextPath.startsWith('//')
        ? `?next=${encodeURIComponent(params.nextPath)}`
        : '';
    window.location.assign(`/api/auth/google${query}`);
    return;
  }

  // 2. Client-side GIS Token Client Popup -> Verified Backend Token Exchange
  if (capabilities.gisReady && capabilities.clientId) {
    await loadGoogleIdentityScript();
    return runGisPopupFlow({
      clientId: capabilities.clientId,
      loginWithGoogleToken: params.loginWithGoogleToken,
      onAuthenticated: params.onAuthenticated,
      onError: params.onError,
    });
  }

  // 3. Supabase OAuth Google Flow (when Supabase project keys are configured)
  if (capabilities.supabaseReady) {
    const nextQuery =
      params.nextPath && params.nextPath.startsWith('/') && !params.nextPath.startsWith('//')
        ? `?provider=supabase&next=${encodeURIComponent(params.nextPath)}`
        : '?provider=supabase';

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback${nextQuery}`,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (error) {
      params.onError(error.message || 'Unable to start Supabase Google authentication.');
    }
    return;
  }

  // 4. Not configured
  params.onUnavailable(
    'Google OAuth is not configured on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your server .env (or configure Google Auth in Supabase) to activate Google Sign-In.'
  );
};
