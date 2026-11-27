import crypto from 'crypto';
import { createRemoteJWKSet, jwtVerify } from 'jose';

export interface VerifiedGoogleProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
  avatar: string;
}

const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const GOOGLE_TOKENINFO_ENDPOINT = 'https://oauth2.googleapis.com/tokeninfo';
const GOOGLE_USERINFO_ENDPOINT = 'https://www.googleapis.com/oauth2/v3/userinfo';

let googleJwks: ReturnType<typeof createRemoteJWKSet> | null = null;

const getGoogleJwks = () => {
  if (!googleJwks) {
    googleJwks = createRemoteJWKSet(new URL(GOOGLE_JWKS_URL));
  }
  return googleJwks;
};

export const DEFAULT_GOOGLE_CLIENT_ID =
  '268292534206-5a26e9ivesnat2g7hk7p386rh6gcf6vk.apps.googleusercontent.com';

const cleanEnvValue = (val?: string): string => {
  const trimmed = (val || '').trim();
  if (
    !trimmed ||
    trimmed.includes('your_google_') ||
    trimmed.includes('<') ||
    trimmed.startsWith('placeholder')
  ) {
    return '';
  }
  return trimmed;
};

export const getGoogleClientId = (): string => {
  return (
    cleanEnvValue(process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID) ||
    DEFAULT_GOOGLE_CLIENT_ID
  );
};

export const getGoogleClientSecret = (): string => {
  return cleanEnvValue(process.env.GOOGLE_CLIENT_SECRET);
};

export const getConfiguredGoogleRedirectUri = (): string => {
  return cleanEnvValue(process.env.GOOGLE_REDIRECT_URI);
};

export const getGoogleAuthConfig = () => {
  const clientId = getGoogleClientId();
  const clientSecret = getGoogleClientSecret();

  return {
    configured: Boolean(clientId),
    oauthRedirectReady: Boolean(clientId && clientSecret),
    gisReady: Boolean(clientId),
    clientId,
  };
};

/**
 * Generates CSPRNG state, nonce, and PKCE S256 verifier/challenge values.
 */
export const createOAuthPkceParams = () => {
  const state = crypto.randomBytes(24).toString('base64url');
  const nonce = crypto.randomBytes(24).toString('base64url');
  const codeVerifier = crypto.randomBytes(48).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');

  return { state, nonce, codeVerifier, codeChallenge };
};

export const safeStringEqual = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

export const buildGoogleAuthorizationUrl = (params: {
  redirectUri: string;
  state: string;
  nonce: string;
  codeChallenge: string;
}): string => {
  const clientId = getGoogleClientId();
  if (!clientId) {
    throw new Error('GOOGLE_CLIENT_ID is not configured on the server.');
  }

  const url = new URL(GOOGLE_AUTH_ENDPOINT);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', params.redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', params.state);
  url.searchParams.set('nonce', params.nonce);
  url.searchParams.set('code_challenge', params.codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('prompt', 'select_account');
  url.searchParams.set('access_type', 'online');

  return url.toString();
};

/**
 * Cryptographically verifies a Google OIDC ID token against Google's JWKS keys.
 */
export const verifyGoogleIdToken = async (
  idToken: string,
  expectedNonce?: string
): Promise<VerifiedGoogleProfile> => {
  const clientId = getGoogleClientId();
  if (!clientId) {
    throw new Error('Google Sign-In is not configured on the server (missing GOOGLE_CLIENT_ID).');
  }

  const { payload } = await jwtVerify(idToken, getGoogleJwks(), {
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
    audience: clientId,
  });

  if (expectedNonce) {
    const tokenNonce = typeof payload.nonce === 'string' ? payload.nonce : '';
    if (!tokenNonce || !safeStringEqual(tokenNonce, expectedNonce)) {
      throw new Error('Google ID token nonce mismatch.');
    }
  }

  const sub = typeof payload.sub === 'string' ? payload.sub : '';
  const email = typeof payload.email === 'string' ? payload.email.toLowerCase().trim() : '';
  const emailVerified = Boolean(payload.email_verified);

  if (!sub || !email) {
    throw new Error('Google ID token is missing required account identity fields.');
  }

  if (!emailVerified) {
    throw new Error('Your Google account email address must be verified before signing in.');
  }

  const rawName = typeof payload.name === 'string' ? payload.name.trim() : '';
  const fallbackName = email.split('@')[0] || 'User';

  return {
    sub,
    email,
    emailVerified: true,
    name: rawName || fallbackName,
    avatar: typeof payload.picture === 'string' ? payload.picture : '',
  };
};

/**
 * Exchanges an OAuth 2.0 authorization code + PKCE verifier at Google's token endpoint
 * and verifies the returned OIDC ID token.
 */
export const exchangeGoogleCodeForProfile = async (params: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
  expectedNonce: string;
}): Promise<VerifiedGoogleProfile> => {
  const clientId = getGoogleClientId();
  const clientSecret = getGoogleClientSecret();

  if (!clientId || !clientSecret) {
    throw new Error('GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are required for Google OAuth callback.');
  }

  const body = new URLSearchParams({
    code: params.code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: params.redirectUri,
    grant_type: 'authorization_code',
    code_verifier: params.codeVerifier,
  });

  const tokenRes = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  const tokenData: any = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenData?.id_token) {
    const errMsg =
      tokenData?.error_description ||
      tokenData?.error ||
      `Google token exchange failed with status ${tokenRes.status}`;
    throw new Error(errMsg);
  }

  return verifyGoogleIdToken(String(tokenData.id_token), params.expectedNonce);
};

/**
 * Verifies a Google OAuth 2.0 access token (from GIS popup Token Client) against
 * Google tokeninfo (strict audience check) and fetches verified userinfo profile.
 */
export const verifyGoogleAccessToken = async (
  accessToken: string
): Promise<VerifiedGoogleProfile> => {
  const clientId = getGoogleClientId();
  if (!clientId) {
    throw new Error('Google Sign-In is not configured on the server (missing GOOGLE_CLIENT_ID).');
  }

  const infoRes = await fetch(
    `${GOOGLE_TOKENINFO_ENDPOINT}?access_token=${encodeURIComponent(accessToken)}`
  );
  const infoData: any = await infoRes.json().catch(() => ({}));
  const tokenAud = infoData?.aud || infoData?.azp || '';

  if (!infoRes.ok || !tokenAud || tokenAud !== clientId) {
    throw new Error('Google access token is invalid or was issued for a different application.');
  }

  const profileRes = await fetch(GOOGLE_USERINFO_ENDPOINT, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const profile: any = await profileRes.json().catch(() => ({}));

  if (!profileRes.ok || !profile?.sub || !profile?.email) {
    throw new Error('Unable to retrieve verified Google profile information.');
  }

  const emailVerified =
    profile.email_verified === true || profile.email_verified === 'true';
  if (!emailVerified) {
    throw new Error('Your Google account email address must be verified before signing in.');
  }

  const email = String(profile.email).toLowerCase().trim();
  return {
    sub: String(profile.sub),
    email,
    emailVerified: true,
    name: String(profile.name || email.split('@')[0]).trim(),
    avatar: typeof profile.picture === 'string' ? profile.picture : '',
  };
};
