import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { store } from '../seed/seedData.js';
import { UserModel } from '../models/User.js';
import { PasswordResetModel } from '../models/PasswordReset.js';
import { isConnectedToMongo } from '../config/db.js';
import { signToken, JWT_SECRET } from '../middleware/authMiddleware.js';
import {
  sendWelcomeEmail,
  sendPasswordResetOtpEmail,
  sendPasswordResetConfirmationEmail,
} from '../services/emailService.js';
import { notifyNewUser } from '../services/websocketService.js';
import { dispatchAdminNotifications } from '../utils/adminNotifications.js';
import {
  getGoogleAuthConfig,
  getConfiguredGoogleRedirectUri,
  createOAuthPkceParams,
  buildGoogleAuthorizationUrl,
  exchangeGoogleCodeForProfile,
  verifyGoogleIdToken,
  verifyGoogleAccessToken,
  safeStringEqual,
  VerifiedGoogleProfile,
} from '../services/googleAuthService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;
const GOOGLE_OAUTH_STATE_COOKIE = 'ri_google_oauth';

const hashOtp = (otp: string, email: string): string => {
  return crypto.createHmac('sha256', JWT_SECRET).update(`${email.toLowerCase().trim()}:${otp.trim()}`).digest('hex');
};

const isHttpsRequest = (req: Request): boolean => {
  const forwardedProto = req.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  return Boolean(req.secure || forwardedProto === 'https');
};

const setAuthCookie = (req: Request, res: Response, token: string) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const formatUserResponse = (user: any) => ({
  id: String(user._id || user.id || ''),
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone || '',
  avatar: user.avatar || '',
  authProvider:
    user.authProvider ||
    (user.googleId ? (user.passwordHash ? 'hybrid' : 'google') : 'local'),
  emailVerified: Boolean(user.emailVerified || user.googleId),
  hasPassword: Boolean(user.passwordHash),
  createdAt: user.createdAt,
});

const sanitizeNextPath = (rawNext: unknown): string => {
  if (typeof rawNext !== 'string') return '';
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/api')) {
    return '';
  }
  return trimmed;
};

const resolveSafeOrigin = (req: Request): string => {
  const configuredRedirect = getConfiguredGoogleRedirectUri();
  if (configuredRedirect) {
    try {
      return new URL(configuredRedirect).origin;
    } catch {
      // Fall back to request-derived origin below
    }
  }

  const forwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || req.get('host') || '';
  const proto =
    req.get('x-forwarded-proto')?.split(',')[0]?.trim() ||
    (req.secure ? 'https' : req.protocol || 'http');

  if (host) {
    try {
      const candidate = new URL(`${proto}://${host}`);
      return candidate.origin;
    } catch {
      // Ignore malformed host header
    }
  }

  if (process.env.CLIENT_URL) {
    try {
      return new URL(process.env.CLIENT_URL).origin;
    } catch {
      // Ignore malformed CLIENT_URL
    }
  }

  return 'http://localhost:5173';
};

const buildRedirectUrl = (origin: string, pathWithQuery: string): string => {
  return `${origin.replace(/\/+$/, '')}${pathWithQuery}`;
};

const findUserByIdHybrid = async (id: string) => {
  let user: any = null;
  if (isConnectedToMongo) {
    try {
      user = await UserModel.findById(id).select('-passwordHash');
    } catch (e) {
      console.warn('[MongoDB findById failed, falling back to memory store]:', e);
    }
  }
  if (!user) {
    user = store.users.find((u) => u._id === id);
  }
  return user;
};

const findOrCreateGoogleUser = async (
  profile: VerifiedGoogleProfile
): Promise<{ user: any; isNewUser: boolean }> => {
  const normalizedEmail = profile.email.toLowerCase().trim();
  let existingUser: any = null;

  if (isConnectedToMongo) {
    try {
      existingUser = await UserModel.findOne({
        $or: [{ googleId: profile.sub }, { email: normalizedEmail }],
      });
    } catch (e) {
      console.warn('[MongoDB Google findOne failed, checking memory store]:', e);
    }
  }

  if (!existingUser) {
    existingUser = store.users.find(
      (u) => (u.googleId && u.googleId === profile.sub) || u.email === normalizedEmail
    );
  }

  if (existingUser) {
    if (existingUser.isActive === false) {
      throw Object.assign(
        new Error('Your account is currently inactive. Please contact Reliable Info Tech support.'),
        { statusCode: 403 }
      );
    }

    if (existingUser.googleId && existingUser.googleId !== profile.sub) {
      throw Object.assign(
        new Error('This email address is already linked to a different Google account.'),
        { statusCode: 409 }
      );
    }

    existingUser.googleId = profile.sub;
    existingUser.emailVerified = true;
    existingUser.authProvider = existingUser.passwordHash ? 'hybrid' : 'google';
    if (!existingUser.avatar && profile.avatar) {
      existingUser.avatar = profile.avatar;
    }
    if (!existingUser.name && profile.name) {
      existingUser.name = profile.name;
    }

    if (typeof existingUser.save === 'function') {
      await existingUser.save();
    } else {
      existingUser.updatedAt = new Date();
    }

    // Keep fallback memory store synchronized when an account also exists there
    const storeMirror = store.users.find((u) => u.email === normalizedEmail);
    if (storeMirror && storeMirror !== existingUser) {
      storeMirror.googleId = existingUser.googleId;
      storeMirror.emailVerified = true;
      storeMirror.authProvider = existingUser.authProvider;
      if (!storeMirror.avatar && existingUser.avatar) {
        storeMirror.avatar = existingUser.avatar;
      }
      storeMirror.updatedAt = new Date();
    }

    return { user: existingUser, isNewUser: false };
  }

  // Provision brand-new client account (strictly non-privileged USER role)
  let newUser: any = null;
  if (isConnectedToMongo) {
    try {
      newUser = await UserModel.create({
        name: profile.name,
        email: normalizedEmail,
        passwordHash: '',
        phone: '',
        avatar: profile.avatar || '',
        googleId: profile.sub,
        authProvider: 'google',
        emailVerified: true,
        role: 'USER',
        isActive: true,
      });
    } catch (e) {
      console.warn('[MongoDB Google user create failed, falling back to memory store]:', e);
      newUser = null;
    }
  }

  if (!newUser) {
    newUser = {
      _id: `usr_${Date.now()}`,
      name: profile.name,
      email: normalizedEmail,
      passwordHash: '',
      phone: '',
      avatar: profile.avatar || '',
      googleId: profile.sub,
      authProvider: 'google',
      emailVerified: true,
      role: 'USER',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    store.users.push(newUser);
  }

  sendWelcomeEmail(newUser.email, newUser.name).catch((err) => {
    console.warn('[Brevo Welcome Email Dispatch Error]:', err?.message);
  });

  const userPayload = {
    id: newUser._id.toString(),
    _id: newUser._id.toString(),
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    phone: newUser.phone || '',
    avatar: newUser.avatar || '',
    createdAt: newUser.createdAt,
  };

  notifyNewUser(userPayload);
  dispatchAdminNotifications({
    title: 'New Client Signed Up via Google',
    message: `${newUser.name} (${newUser.email}) joined via Google Authentication.`,
    type: 'SYSTEM',
    referenceId: newUser._id.toString(),
  }).catch(() => {});

  return { user: newUser, isNewUser: true };
};


export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone } = req.body || {};

    // 1. Strict Validation
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required and must be at least 2 characters.',
      });
    }

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'A valid email address is required.',
      });
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.toLowerCase().trim();

    // 2. Duplicate Account Check
    let existingUser: any = null;
    if (isConnectedToMongo) {
      try {
        existingUser = await UserModel.findOne({ email: normalizedEmail });
      } catch (e) {
        console.warn('[MongoDB findOne failed, falling back to memory store]:', e);
      }
    }
    if (!existingUser) {
      existingUser = store.users.find((u) => u.email === normalizedEmail);
    }

    if (existingUser) {
      const msg =
        existingUser.authProvider === 'google' && !existingUser.passwordHash
          ? 'An account with this email is registered with Google Sign-In. Please click "Continue with Google" instead.'
          : 'An account with this email address already exists. Please sign in instead.';
      return res.status(409).json({
        success: false,
        message: msg,
      });
    }

    // 3. Password Hashing
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 4. Strict Role Assignment: Public registrations NEVER receive elevated privileges
    const assignedRole = 'USER';

    let newUser: any;
    if (isConnectedToMongo) {
      try {
        newUser = await UserModel.create({
          name: trimmedName,
          email: normalizedEmail,
          passwordHash,
          phone: phone ? String(phone).trim() : '',
          authProvider: 'local',
          emailVerified: false,
          role: assignedRole,
          isActive: true,
        });
      } catch (e) {
        console.warn('[MongoDB create user failed, falling back to memory store]:', e);
        newUser = null;
      }
    }
    if (!newUser) {
      newUser = {
        _id: `usr_${Date.now()}`,
        name: trimmedName,
        email: normalizedEmail,
        passwordHash,
        phone: phone ? String(phone).trim() : '',
        avatar: '',
        authProvider: 'local',
        emailVerified: false,
        role: assignedRole,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      store.users.push(newUser);
    }

    // 5. Generate Signed JWT Token
    const token = signToken({
      id: newUser._id.toString(),
      email: newUser.email,
      role: newUser.role,
      name: newUser.name,
    });

    setAuthCookie(req, res, token);

    // Dispatch welcome email via Brevo asynchronously
    sendWelcomeEmail(newUser.email, newUser.name).catch((err) => {
      console.warn('[Brevo Welcome Email Dispatch Error]:', err?.message);
    });

    const userPayload = {
      id: newUser._id.toString(),
      _id: newUser._id.toString(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone,
      avatar: newUser.avatar || '',
      createdAt: newUser.createdAt,
    };

    notifyNewUser(userPayload);
    dispatchAdminNotifications({
      title: 'New Client Account Registered',
      message: `${newUser.name} (${newUser.email}) created a new account.`,
      type: 'SYSTEM',
      referenceId: newUser._id.toString(),
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: 'Account created successfully. Welcome to Reliable Info Tech!',
      token,
      user: formatUserResponse(newUser),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Registration failed.' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    let normalizedEmail = String(email).toLowerCase().trim();
    if (normalizedEmail.endsWith('@gmail')) {
      normalizedEmail = normalizedEmail + '.com';
    }

    let user: any = null;
    const alternateEmail = normalizedEmail.includes('@reliableinfotech.io')
      ? normalizedEmail.replace('@reliableinfotech.io', '@devcraft.io')
      : normalizedEmail.replace('@devcraft.io', '@reliableinfotech.io');

    if (isConnectedToMongo) {
      try {
        user = await UserModel.findOne({ $or: [{ email: normalizedEmail }, { email: alternateEmail }] });
      } catch (e) {
        console.warn('[MongoDB findOne user failed, falling back to memory store]:', e);
      }
    }
    if (!user) {
      user = store.users.find((u) => u.email === normalizedEmail || u.email === alternateEmail);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (user.isActive === false) {
      return res.status(401).json({
        success: false,
        message: 'Your account is currently inactive. Please contact Reliable Info Tech support.',
      });
    }

    if (!user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: 'This account uses Google Sign-In. Please click "Continue with Google" to access your account.',
      });
    }

    const isMatch = await bcrypt.compare(String(password), user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken({
      id: String(user._id || ''),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    setAuthCookie(req, res, token);

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatUserResponse(user),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Login failed.' });
  }
};

export const logout = async (req: Request, res: Response) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: 'lax',
    path: '/',
  });
  return res.json({ success: true, message: 'Logged out successfully.' });
};

/**
 * GET /api/auth/google/config
 * Exposes safe non-secret OAuth client capabilities to the frontend.
 */
export const getGoogleConfig = async (_req: Request, res: Response) => {
  const cfg = getGoogleAuthConfig();
  const rawBroker = (
    process.env.GOOGLE_AUTH_BROKER_ORIGIN ||
    process.env.PUBLIC_APP_URL ||
    ''
  ).trim();
  let brokerOrigin = '';
  if (rawBroker) {
    try {
      const parsed = new URL(rawBroker);
      if (parsed.protocol === 'https:') {
        brokerOrigin = parsed.origin;
      }
    } catch {
      brokerOrigin = '';
    }
  }

  return res.json({
    success: true,
    data: {
      configured: cfg.configured,
      oauthRedirectReady: cfg.oauthRedirectReady,
      gisReady: cfg.gisReady,
      clientId: cfg.clientId,
      brokerOrigin,
    },
  });
};

/**
 * GET /api/auth/google
 * Starts server-side OAuth 2.0 Authorization Code + PKCE flow with CSRF state cookie.
 */
export const startGoogleOAuth = async (req: Request, res: Response) => {
  const origin = resolveSafeOrigin(req);
  const cfg = getGoogleAuthConfig();

  if (!cfg.oauthRedirectReady) {
    if (req.headers.accept?.includes('application/json')) {
      return res.status(503).json({
        success: false,
        message:
          'Google OAuth redirect is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server environment variables.',
      });
    }
    return res.redirect(buildRedirectUrl(origin, '/login?authError=google_not_configured'));
  }

  try {
    const redirectUri = getConfiguredGoogleRedirectUri() || `${origin}/api/auth/google/callback`;
    const nextPath = sanitizeNextPath(req.query.next);
    const { state, nonce, codeVerifier, codeChallenge } = createOAuthPkceParams();

    const stateToken = jwt.sign(
      {
        purpose: 'google_oauth_state',
        state,
        nonce,
        codeVerifier,
        redirectUri,
        origin,
        next: nextPath,
      },
      JWT_SECRET,
      { expiresIn: '10m' }
    );

    res.cookie(GOOGLE_OAUTH_STATE_COOKIE, stateToken, {
      httpOnly: true,
      secure: isHttpsRequest(req),
      sameSite: 'lax',
      path: '/',
      maxAge: 10 * 60 * 1000,
    });

    const authUrl = buildGoogleAuthorizationUrl({
      redirectUri,
      state,
      nonce,
      codeChallenge,
    });

    return res.redirect(authUrl);
  } catch (error: any) {
    console.error('[Google OAuth start error]:', error?.message);
    return res.redirect(buildRedirectUrl(origin, '/login?authError=google_failed'));
  }
};

/**
 * GET /api/auth/google/callback
 * Validates state & PKCE, exchanges code with Google, verifies OIDC ID token,
 * signs session JWT into HTTP-only cookie, and redirects cleanly to /auth/callback.
 */
export const googleOAuthCallback = async (req: Request, res: Response) => {
  const fallbackOrigin = resolveSafeOrigin(req);
  const stateCookie = req.cookies?.[GOOGLE_OAUTH_STATE_COOKIE];

  res.clearCookie(GOOGLE_OAUTH_STATE_COOKIE, {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: 'lax',
    path: '/',
  });

  if (!stateCookie) {
    return res.redirect(buildRedirectUrl(fallbackOrigin, '/login?authError=google_state_expired'));
  }

  let tx: any = null;
  try {
    tx = jwt.verify(stateCookie, JWT_SECRET) as any;
  } catch {
    return res.redirect(buildRedirectUrl(fallbackOrigin, '/login?authError=google_state_expired'));
  }

  const origin = typeof tx?.origin === 'string' && tx.origin ? tx.origin : fallbackOrigin;

  if (req.query.error) {
    const code = req.query.error === 'access_denied' ? 'google_cancelled' : 'google_failed';
    return res.redirect(buildRedirectUrl(origin, `/login?authError=${code}`));
  }

  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const returnedState = typeof req.query.state === 'string' ? req.query.state : '';

  if (
    tx?.purpose !== 'google_oauth_state' ||
    !code ||
    !returnedState ||
    typeof tx.state !== 'string' ||
    !safeStringEqual(returnedState, tx.state)
  ) {
    return res.redirect(buildRedirectUrl(origin, '/login?authError=google_state_invalid'));
  }

  try {
    const googleProfile = await exchangeGoogleCodeForProfile({
      code,
      codeVerifier: tx.codeVerifier,
      redirectUri: tx.redirectUri,
      expectedNonce: tx.nonce,
    });

    const { user } = await findOrCreateGoogleUser(googleProfile);
    const token = signToken({
      id: String(user._id || user.id || ''),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    setAuthCookie(req, res, token);

    const safeNext = sanitizeNextPath(tx.next);
    const callbackPath = safeNext
      ? `/auth/callback?provider=google&next=${encodeURIComponent(safeNext)}`
      : '/auth/callback?provider=google';

    return res.redirect(buildRedirectUrl(origin, callbackPath));
  } catch (error: any) {
    console.error('[Google OAuth callback error]:', error?.message);
    const errParam =
      error?.statusCode === 403
        ? 'account_inactive'
        : error?.statusCode === 409
        ? 'google_account_conflict'
        : 'google_failed';
    return res.redirect(buildRedirectUrl(origin, `/login?authError=${errParam}`));
  }
};

/**
 * POST /api/auth/google
 * Authenticates via verified Google OIDC ID token (`credential`), GIS OAuth2 `accessToken`,
 * or a Supabase Google session JWT (`supabaseAccessToken`).
 */
export const googleTokenLogin = async (req: Request, res: Response) => {
  try {
    const { credential, accessToken, supabaseAccessToken } = req.body || {};

    let googleProfile: VerifiedGoogleProfile | null = null;

    if (typeof credential === 'string' && credential.trim()) {
      googleProfile = await verifyGoogleIdToken(credential.trim());
    } else if (typeof accessToken === 'string' && accessToken.trim()) {
      googleProfile = await verifyGoogleAccessToken(accessToken.trim());
    } else if (typeof supabaseAccessToken === 'string' && supabaseAccessToken.trim()) {
      const { verifySupabaseJWT } = await import('../services/supabaseService.js');
      const verified = await verifySupabaseJWT(supabaseAccessToken.trim());
      const supaUser: any = verified?.user;
      const claims: any = verified?.claims || {};
      const email = String(supaUser?.email || claims?.email || '').toLowerCase().trim();
      const sub = String(supaUser?.id || claims?.sub || '').trim();
      const metadata: any = supaUser?.user_metadata || claims?.user_metadata || {};
      const appMeta: any = supaUser?.app_metadata || claims?.app_metadata || {};

      if (!email || !sub) {
        return res.status(401).json({
          success: false,
          message: 'Verified Supabase Google session is missing identity claims.',
        });
      }

      const providers = Array.isArray(appMeta?.providers)
        ? appMeta.providers
        : appMeta?.provider
        ? [appMeta.provider]
        : [];
      if (providers.length > 0 && !providers.includes('google')) {
        return res.status(400).json({
          success: false,
          message: 'Supabase session was not authenticated with Google.',
        });
      }

      googleProfile = {
        sub: String(metadata?.provider_id || metadata?.sub || sub),
        email,
        emailVerified: Boolean(supaUser?.email_confirmed_at || metadata?.email_verified || true),
        name: String(metadata?.full_name || metadata?.name || email.split('@')[0]).trim(),
        avatar: String(metadata?.avatar_url || metadata?.picture || ''),
      };
    } else {
      return res.status(400).json({
        success: false,
        message: 'Missing Google authentication credential.',
      });
    }

    const { user, isNewUser } = await findOrCreateGoogleUser(googleProfile);
    const token = signToken({
      id: String(user._id || user.id || ''),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    setAuthCookie(req, res, token);

    return res.json({
      success: true,
      isNewUser,
      message: isNewUser
        ? 'Google account linked and workspace created!'
        : 'Signed in with Google successfully.',
      token,
      user: formatUserResponse(user),
    });
  } catch (error: any) {
    const status = error?.statusCode || 401;
    return res.status(status).json({
      success: false,
      message: error?.message || 'Google authentication verification failed.',
    });
  }
};


export const getMe = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }

    const user = await findUserByIdHybrid(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({
      success: true,
      user: formatUserResponse(user),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/auth/session
 * Returns active authenticated session token + user over JSON (for cookie-to-SPA OAuth hydration).
 */
export const getSession = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'No active session.' });
    }

    const user = await findUserByIdHybrid(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const token = signToken({
      id: String(user._id || user.id || ''),
      email: user.email,
      role: user.role,
      name: user.name,
    });
    setAuthCookie(req, res, token);

    return res.json({
      success: true,
      token,
      user: formatUserResponse(user),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to restore session.' });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }

    const { name, phone, avatar, password } = req.body;

    let user: any = null;
    if (isConnectedToMongo) {
      user = await UserModel.findById(req.user.id);
      if (user) {
        if (name) user.name = name;
        if (phone !== undefined) user.phone = phone;
        if (avatar !== undefined) user.avatar = avatar;
        if (password) {
          const salt = await bcrypt.genSalt(10);
          user.passwordHash = await bcrypt.hash(password, salt);
          if (user.googleId || user.authProvider === 'google') {
            user.authProvider = 'hybrid';
          }
        }
        await user.save();
      }
    }
    if (!user) {
      user = store.users.find((u) => u._id === req.user?.id);
      if (user) {
        if (name) user.name = name;
        if (phone !== undefined) user.phone = phone;
        if (avatar !== undefined) user.avatar = avatar;
        if (password) {
          const salt = await bcrypt.genSalt(10);
          user.passwordHash = await bcrypt.hash(password, salt);
          if (user.googleId || user.authProvider === 'google') {
            user.authProvider = 'hybrid';
          }
        }
        user.updatedAt = new Date();
      }
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: formatUserResponse(user),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Initiate Forgot Password Flow:
 * Generates 6-digit cryptographic OTP, hashes it, stores with TTL,
 * signs JWT resetToken, and dispatches email via Brevo.
 */
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Verify user exists in Mongo or in-memory store
    let user: any = null;
    if (isConnectedToMongo) {
      try {
        user = await UserModel.findOne({ email: normalizedEmail });
      } catch (e) {
        console.warn('[MongoDB findOne failed in forgotPassword, checking store]:', e);
      }
    }
    if (!user) {
      user = store.users.find((u) => u.email === normalizedEmail);
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account registered with this email address.',
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact support.',
      });
    }

    // 1. Generate 6-Digit Cryptographic OTP
    const rawOtp = crypto.randomInt(100000, 999999).toString();
    const otpHash = hashOtp(rawOtp, normalizedEmail);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    // 2. Sign JWT resetToken bound to this email and purpose
    const resetToken = jwt.sign(
      { email: normalizedEmail, purpose: 'pwd_reset_pending' },
      JWT_SECRET,
      { expiresIn: `${OTP_EXPIRY_MINUTES}m` }
    );

    // 3. Persist in MongoDB & In-Memory Store
    if (isConnectedToMongo) {
      try {
        // Delete previous unused reset requests for this email to avoid clutter
        await PasswordResetModel.deleteMany({ email: normalizedEmail, isUsed: false });
        await PasswordResetModel.create({
          email: normalizedEmail,
          otpHash,
          resetToken,
          attempts: 0,
          isUsed: false,
          expiresAt,
        });
      } catch (dbErr) {
        console.warn('[MongoDB PasswordResetModel create failed, falling back to store]:', dbErr);
      }
    }

    // Always maintain in store for hybrid resilience
    const existingStoreIndex = store.passwordResets.findIndex(
      (r: any) => r.email === normalizedEmail && !r.isUsed
    );
    const storeRecord = {
      _id: `rst_${Date.now()}`,
      email: normalizedEmail,
      otpHash,
      resetToken,
      attempts: 0,
      isUsed: false,
      expiresAt,
      createdAt: new Date(),
    };
    if (existingStoreIndex >= 0) {
      store.passwordResets[existingStoreIndex] = storeRecord;
    } else {
      store.passwordResets.push(storeRecord);
    }

    // 4. Dispatch Email via Brevo REST API
    const emailResult = await sendPasswordResetOtpEmail(normalizedEmail, user.name || 'User', rawOtp);
    const isEmailDelivered = emailResult.success;

    if (!isEmailDelivered) {
      console.warn(`[ForgotPassword] Email delivery failed for ${normalizedEmail}:`, emailResult.error);
      return res.status(502).json({
        success: false,
        message: 'Unable to deliver the verification code to your email inbox right now. Please try again in a moment.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `A 6-digit verification code has been sent directly to your email (${normalizedEmail}). Please check your inbox or spam folder.`,
      resetToken,
      email: normalizedEmail,
      emailDelivered: true,
    });
  } catch (error: any) {
    console.error('[forgotPassword error]:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to process password reset request.',
    });
  }
};

/**
 * Verify 6-digit OTP code with JWT session token.
 * Validates attempt limit, expiration, and returns signed verificationToken.
 */
export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp, resetToken } = req.body;

    if (!email || !otp || !resetToken) {
      return res.status(400).json({
        success: false,
        message: 'Email, verification code (OTP), and session token are required.',
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const cleanOtp = String(otp).trim();

    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({
        success: false,
        message: 'The verification code must be exactly 6 digits.',
      });
    }

    // 1. Verify incoming resetToken JWT
    let decoded: any = null;
    try {
      decoded = jwt.verify(resetToken, JWT_SECRET) as any;
    } catch (_err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session. Please request a new verification code.',
      });
    }

    if (decoded.email !== normalizedEmail || decoded.purpose !== 'pwd_reset_pending') {
      return res.status(401).json({
        success: false,
        message: 'Invalid reset session token.',
      });
    }

    // 2. Fetch reset record from MongoDB or Store
    let resetRecord: any = null;
    if (isConnectedToMongo) {
      try {
        resetRecord = await PasswordResetModel.findOne({
          email: normalizedEmail,
          resetToken,
          isUsed: false,
        }).sort({ createdAt: -1 });
      } catch (dbErr) {
        console.warn('[MongoDB findOne PasswordReset failed, using store]:', dbErr);
      }
    }
    if (!resetRecord) {
      resetRecord = store.passwordResets
        .slice()
        .reverse()
        .find((r: any) => r.email === normalizedEmail && r.resetToken === resetToken && !r.isUsed);
    }

    if (!resetRecord) {
      return res.status(400).json({
        success: false,
        message: 'No active verification request found. Please request a new code.',
      });
    }

    // Check expiration
    if (new Date() > new Date(resetRecord.expiresAt)) {
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new code.',
      });
    }

    // Check attempt lockout
    if (resetRecord.attempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({
        success: false,
        message: 'Too many incorrect attempts. For your security, this code has been invalidated. Please request a new one.',
      });
    }

    // 3. Verify OTP Hash
    const expectedHash = hashOtp(cleanOtp, normalizedEmail);
    const hashMatches = resetRecord.otpHash === expectedHash;

    if (!hashMatches) {
      resetRecord.attempts += 1;
      if (typeof resetRecord.save === 'function') {
        await resetRecord.save();
      }
      const attemptsRemaining = MAX_OTP_ATTEMPTS - resetRecord.attempts;
      return res.status(400).json({
        success: false,
        message: attemptsRemaining > 0
          ? `Invalid verification code. ${attemptsRemaining} attempt${attemptsRemaining === 1 ? '' : 's'} remaining.`
          : 'Too many incorrect attempts. Please request a new verification code.',
        attemptsRemaining,
      });
    }

    // 4. Issue signed verificationToken (valid for 15 minutes)
    const verificationToken = jwt.sign(
      { email: normalizedEmail, purpose: 'pwd_reset_verified' },
      JWT_SECRET,
      { expiresIn: '15m' }
    );

    resetRecord.verificationToken = verificationToken;
    if (typeof resetRecord.save === 'function') {
      await resetRecord.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Code verified successfully! You may now set your new password.',
      verificationToken,
    });
  } catch (error: any) {
    console.error('[verifyOtp error]:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'OTP verification failed.',
    });
  }
};

/**
 * Reset Password using verified JWT token
 */
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email, newPassword, verificationToken } = req.body;

    if (!email || !newPassword || !verificationToken) {
      return res.status(400).json({
        success: false,
        message: 'Email, new password, and verification token are required.',
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters in length.',
      });
    }

    // 1. Verify verificationToken
    let decoded: any = null;
    try {
      decoded = jwt.verify(verificationToken, JWT_SECRET) as any;
    } catch (_err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired verification session. Please restart password recovery.',
      });
    }

    if (decoded.email !== normalizedEmail || decoded.purpose !== 'pwd_reset_verified') {
      return res.status(401).json({
        success: false,
        message: 'Verification token is invalid or does not match email.',
      });
    }

    // 2. Mark reset record as used
    if (isConnectedToMongo) {
      try {
        await PasswordResetModel.updateMany(
          { email: normalizedEmail, verificationToken },
          { $set: { isUsed: true } }
        );
      } catch (dbErr) {
        console.warn('[MongoDB PasswordResetModel updateMany failed]:', dbErr);
      }
    }
    const storeRecord = store.passwordResets.find(
      (r: any) => r.email === normalizedEmail && r.verificationToken === verificationToken
    );
    if (storeRecord) {
      storeRecord.isUsed = true;
    }

    // 3. Hash new password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    // 4. Update user in MongoDB & Store
    let updatedUser: any = null;
    if (isConnectedToMongo) {
      try {
        const existingMongoUser = await UserModel.findOne({ email: normalizedEmail });
        if (existingMongoUser) {
          existingMongoUser.passwordHash = passwordHash;
          if (existingMongoUser.googleId || existingMongoUser.authProvider === 'google') {
            existingMongoUser.authProvider = 'hybrid';
          }
          existingMongoUser.updatedAt = new Date();
          await existingMongoUser.save();
          updatedUser = existingMongoUser;
        }
      } catch (dbErr) {
        console.warn('[MongoDB update User failed, fallback to store]:', dbErr);
      }
    }
    const userInStore = store.users.find((u) => u.email === normalizedEmail);
    if (userInStore) {
      userInStore.passwordHash = passwordHash;
      if (userInStore.googleId || userInStore.authProvider === 'google') {
        userInStore.authProvider = 'hybrid';
      }
      userInStore.updatedAt = new Date();
      if (!updatedUser) updatedUser = userInStore;
    }

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User account could not be found to update password.',
      });
    }

    // 5. Send security alert email asynchronously
    sendPasswordResetConfirmationEmail(normalizedEmail, updatedUser.name || 'User').catch((err) => {
      console.warn('[Password Reset Confirmation Email Failed]:', err?.message);
    });

    return res.status(200).json({
      success: true,
      message: 'Your password has been successfully reset! You can now log in with your new credentials.',
    });
  } catch (error: any) {
    console.error('[resetPassword error]:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to reset password.',
    });
  }
};

