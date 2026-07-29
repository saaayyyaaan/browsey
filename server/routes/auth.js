import { Hono } from 'hono';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq, and, isNull, isNotNull } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users, userSocialLinks, userPasskeys, verificationCodes } from '../db/schema/index.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../services/email.js';
import * as usersDal from '../dal/users.js';
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from '@simplewebauthn/server';
import { generateSecret, generateURI, verify as verifyTOTPCode } from 'otplib';
import QRCode from 'qrcode';
import { isDisposableEmail } from '../services/disposableEmail.js';

const JWT_SECRET = process.env.JWT_SECRET || 'browsey-secret-key-2026';
const app = new Hono();

// In-memory challenge store for WebAuthn
const currentChallenges = new Map();

// Helper to sanitize user object and ensure boolean types
export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _, totpSecret: __, ...userWithoutPassword } = user;
  return {
    ...userWithoutPassword,
    isVerified: Boolean(user.isVerified),
    totpEnabled: Boolean(user.totpEnabled),
    twoFactorEnabled: Boolean(user.twoFactorEnabled),
  };
}

// Helper to generate JWT
function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email, isVerified: Boolean(user.isVerified) },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

// Middleware: Authenticate Request
export async function authMiddleware(c, next) {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.substring(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const [user] = await db.select().from(users).where(and(eq(users.id, payload.id), isNull(users.deletedAt))).limit(1);
    if (!user) return c.json({ error: 'User not found' }, 401);
    c.set('user', user);
    await next();
  } catch (err) {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }
}

// Middleware: Require Email Verification
export async function requireVerifiedMiddleware(c, next) {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.substring(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const [user] = await db.select().from(users).where(and(eq(users.id, payload.id), isNull(users.deletedAt))).limit(1);
    if (!user) return c.json({ error: 'User not found' }, 401);
    if (!user.isVerified) {
      return c.json({ error: 'Email verification is required to perform this action.' }, 403);
    }
    c.set('user', user);
    await next();
  } catch (err) {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }
}

// Middleware: Optional authentication — sets c.user if token present, otherwise continues
export async function optionalAuth(c, next) {
  const authHeader = c.req.header('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      const [user] = await db.select().from(users).where(and(eq(users.id, payload.id), isNull(users.deletedAt))).limit(1);
      if (user) c.set('user', user);
    } catch (err) { /* ignore invalid tokens */ }
  }
  await next();
}

// GET /api/auth/check-username?username=xyz
app.get('/check-username', optionalAuth, async (c) => {
  const q = (c.req.query('username') || '').toLowerCase().trim();
  if (!q) {
    return c.json({ available: false, reason: 'Username is required' });
  }

  if (!/^[a-z0-9]+$/.test(q)) {
    return c.json({ available: false, reason: 'Only letters and numbers allowed' });
  }

  if (q.length < 3) {
    return c.json({ available: false, reason: 'Must be at least 3 characters long' });
  }

  const viewer = c.get('user');
  if (viewer && viewer.username === q) {
    return c.json({ available: true, isCurrent: true, reason: 'This is your current username' });
  }

  const [existing] = await db.select().from(users)
    .where(and(eq(users.username, q), isNull(users.deletedAt)))
    .limit(1);

  if (existing) {
    return c.json({ available: false, reason: 'Username is already taken' });
  }

  return c.json({ available: true, reason: 'Username is available!' });
});

// POST /api/auth/signup
app.post('/signup', async (c) => {
  try {
    const { username, displayName, email, password } = await c.req.json();

    if (!username || !email || !password) {
      return c.json({ error: 'Username, email, and password are required' }, 400);
    }

    const cleanUsername = username.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
    const cleanEmail = email.toLowerCase().trim();

    if (cleanUsername.length < 3) {
      return c.json({ error: 'Username must be at least 3 characters long and contain only letters and numbers' }, 400);
    }

    // Block temporary/disposable emails
    const disposable = await isDisposableEmail(cleanEmail);
    if (disposable) {
      return c.json({ error: 'Temporary or disposable email addresses are not allowed. Please use a valid personal or work email.' }, 400);
    }

    // Check if username or email already exists among active users
    const [existingUser] = await db.select().from(users)
      .where(and(eq(users.username, cleanUsername), isNull(users.deletedAt)))
      .limit(1);
    if (existingUser) {
      return c.json({ error: 'Username is already taken' }, 400);
    }

    const [existingEmail] = await db.select().from(users)
      .where(and(eq(users.email, cleanEmail), isNull(users.deletedAt)))
      .limit(1);
    if (existingEmail) {
      return c.json({ error: 'An account with this email already exists' }, 400);
    }

    // Purge any old soft-deleted user records with this username or email to release unique constraints
    await db.delete(users).where(and(eq(users.username, cleanUsername), isNotNull(users.deletedAt)));
    await db.delete(users).where(and(eq(users.email, cleanEmail), isNotNull(users.deletedAt)));

    const passwordHash = await bcrypt.hash(password, 10);
    const id = 'u_' + crypto.randomUUID().slice(0, 12);

    const [newUser] = await db.insert(users).values({
      id,
      username: cleanUsername,
      displayName: displayName || cleanUsername,
      email: cleanEmail,
      passwordHash,
      role: 'user',
      isVerified: false, // Lazy verification
    }).returning();

    const token = generateToken(newUser);
    const { passwordHash: _, ...userWithoutPassword } = newUser;

    return c.json({
      user: userWithoutPassword,
      token,
      message: 'Account created successfully! Verification will be required when performing important actions.'
    }, 201);
  } catch (err) {
    console.error('Signup error:', err);
    return c.json({ error: 'Failed to create account: ' + err.message }, 500);
  }
});

// POST /api/auth/login
app.post('/login', async (c) => {
  try {
    const { emailOrUsername, password } = await c.req.json();

    if (!emailOrUsername || !password) {
      return c.json({ error: 'Email/Username and password are required' }, 400);
    }

    const input = emailOrUsername.toLowerCase().trim();

    // Find by email or username
    let user = null;
    if (input.includes('@')) {
      const [u] = await db.select().from(users).where(and(eq(users.email, input), isNull(users.deletedAt))).limit(1);
      user = u;
    } else {
      const [u] = await db.select().from(users).where(and(eq(users.username, input), isNull(users.deletedAt))).limit(1);
      user = u;
    }

    if (!user || !user.passwordHash) {
      return c.json({ error: 'Invalid email/username or password' }, 401);
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return c.json({ error: 'Invalid email/username or password' }, 401);
    }

    // Check if TOTP Authenticator App is turned ON by user
    if (user.totpEnabled) {
      const tempToken = jwt.sign(
        { tempUserId: user.id, isTempTOTP: true },
        JWT_SECRET,
        { expiresIn: '5m' }
      );
      return c.json({
        requiresTOTP: true,
        tempToken,
        message: 'Enter 6-digit code from your Authenticator App',
      });
    }

    const token = generateToken(user);
    return c.json({ user: sanitizeUser(user), token });
  } catch (err) {
    console.error('Login error:', err);
    return c.json({ error: 'Login failed: ' + err.message }, 500);
  }
});

// POST /api/auth/login/verify-totp
app.post('/login/verify-totp', async (c) => {
  try {
    const { tempToken, code } = await c.req.json();
    if (!tempToken || !code) {
      return c.json({ error: 'Session token and code are required' }, 400);
    }

    let payload;
    try {
      payload = jwt.verify(tempToken, JWT_SECRET);
    } catch {
      return c.json({ error: 'Session expired. Please sign in again.' }, 401);
    }

    if (!payload.isTempTOTP || !payload.tempUserId) {
      return c.json({ error: 'Invalid session' }, 400);
    }

    const [user] = await db.select().from(users)
      .where(and(eq(users.id, payload.tempUserId), isNull(users.deletedAt)))
      .limit(1);

    if (!user || !user.totpSecret) return c.json({ error: 'User setup invalid' }, 400);

    const isValid = verifyTOTPCode({ token: code.trim().replace(/[^0-9]/g, ''), secret: user.totpSecret });
    if (!isValid) {
      return c.json({ error: 'Invalid 6-digit code' }, 400);
    }

    const token = generateToken(user);
    const { passwordHash: _, ...userWithoutPassword } = user;
    return c.json({ user: userWithoutPassword, token });
  } catch (err) {
    return c.json({ error: 'TOTP verification failed: ' + err.message }, 500);
  }
});

// ── TOTP Authenticator App Setup Routes ──────────────────────────────────────
app.post('/totp/setup', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    if (!user.isVerified) {
      return c.json({ error: 'Please verify your email address before setting up Authenticator App 2FA.' }, 403);
    }
    const secret = generateSecret();
    const otpauthUrl = generateURI({ label: user.email || user.username, secret, issuer: 'Browsey' });
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

    await db.update(users).set({
      totpSecret: secret,
      updatedAt: new Date().toISOString(),
    }).where(eq(users.id, user.id));

    return c.json({ secret, otpauthUrl, qrCodeDataUrl });
  } catch (err) {
    return c.json({ error: 'Failed to generate TOTP setup: ' + err.message }, 500);
  }
});

app.post('/totp/verify', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const { code } = await c.req.json();
    if (!code || !user.totpSecret) {
      return c.json({ error: 'Code and active setup are required' }, 400);
    }

    const isValid = verifyTOTPCode({ token: code.trim().replace(/[^0-9]/g, ''), secret: user.totpSecret });
    if (!isValid) {
      return c.json({ error: 'Invalid authenticator code. Please check your app and try again.' }, 400);
    }

    const [updatedUser] = await db.update(users).set({
      totpEnabled: true,
      totpVerifiedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }).where(eq(users.id, user.id)).returning();

    const token = generateToken(updatedUser || user);
    return c.json({ success: true, totpEnabled: true, token });
  } catch (err) {
    return c.json({ error: 'Failed to verify TOTP code: ' + err.message }, 500);
  }
});

app.post('/totp/disable', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const { password } = await c.req.json();

    if (user.passwordHash && password) {
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return c.json({ error: 'Incorrect password' }, 400);
      }
    }

    const [updatedUser] = await db.update(users).set({
      totpEnabled: false,
      totpSecret: null,
      updatedAt: new Date().toISOString(),
    }).where(eq(users.id, user.id)).returning();

    const token = generateToken(updatedUser || user);
    return c.json({ success: true, totpEnabled: false, token });
  } catch (err) {
    return c.json({ error: 'Failed to disable Authenticator App: ' + err.message }, 500);
  }
});

// ── Passkey (WebAuthn) Routes ────────────────────────────────────────────────
app.get('/passkeys', authMiddleware, async (c) => {
  const user = c.get('user');
  const passkeys = await db.select().from(userPasskeys).where(eq(userPasskeys.userId, user.id));
  return c.json({ passkeys });
});

app.post('/passkeys/register/options', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    if (!user.isVerified) {
      return c.json({ error: 'Please verify your email address before registering a Passkey.' }, 403);
    }
    const host = c.req.header('host') || 'localhost';
    const rpID = host.split(':')[0];

    const userPasskeyRows = await db.select().from(userPasskeys).where(eq(userPasskeys.userId, user.id));

    const options = await generateRegistrationOptions({
      rpName: 'Browsey',
      rpID,
      userID: new TextEncoder().encode(user.id),
      userName: user.username,
      userDisplayName: user.displayName || user.username,
      attestationType: 'none',
      excludeCredentials: userPasskeyRows.map(p => ({
        id: p.credentialId,
        transports: p.transports ? JSON.parse(p.transports) : undefined,
      })),
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
    });

    currentChallenges.set(`reg_${user.id}`, options.challenge);
    return c.json(options);
  } catch (err) {
    return c.json({ error: 'Failed to generate Passkey options: ' + err.message }, 500);
  }
});

app.post('/passkeys/register/verify', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const { response, deviceName } = await c.req.json();
    const expectedChallenge = currentChallenges.get(`reg_${user.id}`);

    if (!expectedChallenge) {
      return c.json({ error: 'Passkey registration challenge expired. Please try again.' }, 400);
    }
    currentChallenges.delete(`reg_${user.id}`);

    const host = c.req.header('host') || 'localhost';
    const rpID = host.split(':')[0];
    const origin = c.req.header('origin') || `http://${host}`;

    const verification = await verifyRegistrationResponse({
      response,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
    });

    if (!verification.verified || !verification.registrationInfo) {
      return c.json({ error: 'Passkey registration failed verification' }, 400);
    }

    const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;

    const id = 'pk_' + crypto.randomUUID().slice(0, 12);
    const [newPasskey] = await db.insert(userPasskeys).values({
      id,
      userId: user.id,
      credentialId: credential.id,
      publicKey: Buffer.from(credential.publicKey).toString('base64url'),
      counter: credential.counter,
      deviceType: credentialDeviceType,
      backedUp: credentialBackedUp,
      transports: credential.transports ? JSON.stringify(credential.transports) : null,
      name: deviceName || 'Passkey Device',
    }).returning();

    return c.json({ success: true, passkey: newPasskey });
  } catch (err) {
    return c.json({ error: 'Passkey registration error: ' + err.message }, 500);
  }
});

app.delete('/passkeys/:id', authMiddleware, async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');
  await db.delete(userPasskeys).where(and(eq(userPasskeys.id, id), eq(userPasskeys.userId, user.id)));
  return c.json({ success: true });
});

app.post('/passkeys/login/options', async (c) => {
  try {
    const { emailOrUsername } = await c.req.json();
    let allowCredentials = undefined;

    if (emailOrUsername) {
      const input = emailOrUsername.toLowerCase().trim();
      let user = null;
      if (input.includes('@')) {
        const [u] = await db.select().from(users).where(and(eq(users.email, input), isNull(users.deletedAt))).limit(1);
        user = u;
      } else {
        const [u] = await db.select().from(users).where(and(eq(users.username, input), isNull(users.deletedAt))).limit(1);
        user = u;
      }
      if (user) {
        const userPks = await db.select().from(userPasskeys).where(eq(userPasskeys.userId, user.id));
        if (userPks.length > 0) {
          allowCredentials = userPks.map(p => ({
            id: p.credentialId,
            transports: p.transports ? JSON.parse(p.transports) : undefined,
          }));
        }
      }
    }

    const host = c.req.header('host') || 'localhost';
    const rpID = host.split(':')[0];

    const options = await generateAuthenticationOptions({
      rpID,
      allowCredentials,
      userVerification: 'preferred',
    });

    const challengeId = crypto.randomUUID();
    currentChallenges.set(`auth_${challengeId}`, options.challenge);
    return c.json({ ...options, challengeId });
  } catch (err) {
    return c.json({ error: 'Failed to generate Passkey login options: ' + err.message }, 500);
  }
});

app.post('/passkeys/login/verify', async (c) => {
  try {
    const { response, challengeId } = await c.req.json();
    const expectedChallenge = currentChallenges.get(`auth_${challengeId}`);
    if (!expectedChallenge) {
      return c.json({ error: 'Passkey login session expired. Please try again.' }, 400);
    }
    currentChallenges.delete(`auth_${challengeId}`);

    const [passkey] = await db.select().from(userPasskeys).where(eq(userPasskeys.credentialId, response.id)).limit(1);
    if (!passkey) {
      return c.json({ error: 'Passkey credential not recognized' }, 400);
    }

    const [user] = await db.select().from(users).where(and(eq(users.id, passkey.userId), isNull(users.deletedAt))).limit(1);
    if (!user) return c.json({ error: 'User account not found' }, 404);

    const host = c.req.header('host') || 'localhost';
    const rpID = host.split(':')[0];
    const origin = c.req.header('origin') || `http://${host}`;

    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: {
        id: passkey.credentialId,
        publicKey: Buffer.from(passkey.publicKey, 'base64url'),
        counter: passkey.counter,
      },
    });

    if (!verification.verified) {
      return c.json({ error: 'Passkey authentication verification failed' }, 400);
    }

    await db.update(userPasskeys).set({
      counter: verification.authenticationInfo.newCounter,
      lastUsedAt: new Date().toISOString(),
    }).where(eq(userPasskeys.id, passkey.id));

    const token = generateToken(user);
    const { passwordHash: _, ...userWithoutPassword } = user;
    return c.json({ user: userWithoutPassword, token });
  } catch (err) {
    return c.json({ error: 'Passkey login error: ' + err.message }, 500);
  }
});

// DELETE /api/auth/account (PERMANENT HARD DELETION)
app.delete('/account', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const { password } = await c.req.json();

    if (!password) {
      return c.json({ error: 'Password is required to delete account' }, 400);
    }

    if (user.passwordHash) {
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return c.json({ error: 'Incorrect password' }, 400);
      }
    }

    // Permanently wipe user records across all tables
    await db.delete(userPasskeys).where(eq(userPasskeys.userId, user.id));
    await db.delete(verificationCodes).where(eq(verificationCodes.userId, user.id));
    await db.delete(userSocialLinks).where(eq(userSocialLinks.userId, user.id));

    // Permanently delete user from database table
    await db.delete(users).where(eq(users.id, user.id));

    return c.json({ success: true, message: 'Account permanently deleted from database' });
  } catch (err) {
    console.error('Delete account error:', err);
    return c.json({ error: 'Failed to delete account: ' + err.message }, 500);
  }
});

// GET /api/auth/me
app.get('/me', authMiddleware, async (c) => {
  const user = c.get('user');
  return c.json({ user: sanitizeUser(user) });
});

// POST /api/auth/send-verification
app.post('/send-verification', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    if (user.isVerified) {
      return c.json({ message: 'Your email is already verified', isVerified: true });
    }

    // Generate 6-digit OTP code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 mins expiry

    // Save code to DB
    const id = crypto.randomUUID();
    await db.insert(verificationCodes).values({
      id,
      userId: user.id,
      email: user.email,
      code,
      type: 'email_verify',
      expiresAt,
    });

    // Send email via service from verify@auth.browsey.space
    const emailResult = await sendVerificationEmail(user.email, code, user.displayName);

    return c.json({
      message: `Verification code sent to ${user.email}`,
      email: user.email,
      simulated: emailResult.simulated || false,
      devCode: emailResult.devCode || undefined,
    });
  } catch (err) {
    console.error('Send verification error:', err);
    return c.json({ error: 'Failed to send verification code' }, 500);
  }
});

// POST /api/auth/verify-code
app.post('/verify-code', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const { code } = await c.req.json();

    if (!code) {
      return c.json({ error: 'Verification code is required' }, 400);
    }

    // Find valid code in DB
    const [matchingCode] = await db.select().from(verificationCodes)
      .where(and(eq(verificationCodes.userId, user.id), eq(verificationCodes.code, code.trim())))
      .limit(1);

    if (!matchingCode) {
      return c.json({ error: 'Invalid verification code' }, 400);
    }

    if (new Date(matchingCode.expiresAt) < new Date()) {
      return c.json({ error: 'Verification code has expired. Please request a new code.' }, 400);
    }

    // Mark user as verified
    await db.update(users).set({ isVerified: true, updatedAt: new Date().toISOString() }).where(eq(users.id, user.id));

    // Delete used code
    await db.delete(verificationCodes).where(eq(verificationCodes.userId, user.id));

    const updatedUser = { ...user, isVerified: true };
    const newToken = generateToken(updatedUser);

    return c.json({
      success: true,
      message: 'Email verified successfully!',
      user: sanitizeUser(updatedUser),
      token: newToken,
    });
  } catch (err) {
    console.error('Verify code error:', err);
    return c.json({ error: 'Failed to verify code' }, 500);
  }
});

// PATCH /api/auth/profile — require email verification
app.patch('/profile', requireVerifiedMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();

    // Map camelCase to snake_case for Drizzle
    const dbUpdate = {};

    // Check username update if provided
    if (body.username && body.username.toLowerCase().trim() !== user.username) {
      const cleanUsername = body.username.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      if (cleanUsername.length < 3) {
        return c.json({ error: 'Username must be at least 3 characters long (letters and numbers only)' }, 400);
      }
      const { ne } = await import('drizzle-orm');
      const [existing] = await db.select().from(users)
        .where(and(eq(users.username, cleanUsername), isNull(users.deletedAt), ne(users.id, user.id)))
        .limit(1);
      if (existing) {
        return c.json({ error: `Username @${cleanUsername} is already taken` }, 400);
      }
      dbUpdate.username = cleanUsername;
    }

    if (body.displayName !== undefined) dbUpdate.displayName = body.displayName;
    if (body.bio !== undefined) dbUpdate.bio = String(body.bio).slice(0, 180);
    if (body.avatarUrl !== undefined) dbUpdate.avatarUrl = body.avatarUrl;
    if (body.bannerUrl !== undefined) dbUpdate.bannerUrl = body.bannerUrl;
    dbUpdate.updatedAt = new Date().toISOString();

    const [updatedUser] = await db.update(users)
      .set(dbUpdate)
      .where(eq(users.id, user.id))
      .returning();

    if (!updatedUser) return c.json({ error: 'Failed to update profile' }, 500);

    // Handle social links if provided
    if (body.socialLinks !== undefined) {
      await usersDal.setUserSocialLinks(user.id, body.socialLinks || []);
    }

    const newToken = generateToken(updatedUser);
    const { passwordHash: _, ...userWithoutPassword } = updatedUser;
    const socialLinks = await usersDal.getUserSocialLinks(user.id);

    return c.json({ user: { ...userWithoutPassword, socialLinks }, token: newToken });
  } catch (err) {
    console.error('Profile update error:', err);
    return c.json({ error: 'Failed to update profile' }, 500);
  }
});

// POST /api/auth/change-password — Change password for logged-in user
app.post('/change-password', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const { currentPassword, newPassword } = await c.req.json();

    if (!currentPassword || !newPassword) {
      return c.json({ error: 'Current password and new password are required' }, 400);
    }

    if (newPassword.length < 6) {
      return c.json({ error: 'New password must be at least 6 characters long' }, 400);
    }

    if (currentPassword === newPassword) {
      return c.json({ error: 'New password cannot be the same as your current password' }, 400);
    }

    if (user.passwordHash) {
      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) {
        return c.json({ error: 'Incorrect current password' }, 400);
      }
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await db.update(users).set({
      passwordHash: newHash,
      updatedAt: new Date().toISOString(),
    }).where(eq(users.id, user.id));

    return c.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    return c.json({ error: 'Failed to change password: ' + err.message }, 500);
  }
});

// POST /api/auth/forgot-password — Request magic link to reset password
app.post('/forgot-password', async (c) => {
  try {
    const { email } = await c.req.json();
    if (!email || !email.includes('@')) {
      return c.json({ error: 'Please enter a valid email address' }, 400);
    }

    const cleanEmail = email.toLowerCase().trim();
    const [user] = await db.select().from(users).where(and(eq(users.email, cleanEmail), isNull(users.deletedAt))).limit(1);

    if (!user) {
      // For security, don't reveal whether email exists
      return c.json({
        success: true,
        message: 'If an account exists with this email, a magic reset link has been sent.',
      });
    }

    const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30 minutes

    await db.insert(verificationCodes).values({
      id: crypto.randomUUID(),
      userId: user.id,
      email: user.email,
      code: token,
      type: 'password_reset',
      expiresAt,
    });

    const origin = c.req.header('origin') || 'http://localhost:5173';
    const resetLink = `${origin}/reset-password?token=${token}`;

    const sendRes = await sendPasswordResetEmail(user.email, resetLink, user.displayName);

    return c.json({
      success: true,
      message: `Password reset link sent to ${user.email}`,
      simulated: sendRes.simulated || false,
      devToken: sendRes.simulated ? token : undefined,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return c.json({ error: 'Failed to process password reset request' }, 500);
  }
});

// GET /api/auth/verify-reset-token — Validate password reset token
app.get('/verify-reset-token', async (c) => {
  try {
    const token = c.req.query('token');
    if (!token) return c.json({ valid: false, error: 'Reset token is required' }, 400);

    const [record] = await db.select().from(verificationCodes)
      .where(and(eq(verificationCodes.code, token), eq(verificationCodes.type, 'password_reset')))
      .limit(1);

    if (!record) {
      return c.json({ valid: false, error: 'Invalid or expired password reset link' });
    }

    if (new Date(record.expiresAt) < new Date()) {
      return c.json({ valid: false, error: 'Password reset link has expired. Please request a new one.' });
    }

    return c.json({ valid: true, email: record.email });
  } catch (err) {
    return c.json({ valid: false, error: 'Failed to verify token' }, 500);
  }
});

// POST /api/auth/reset-password — Set new password using token
app.post('/reset-password', async (c) => {
  try {
    const { token, newPassword } = await c.req.json();
    if (!token || !newPassword) {
      return c.json({ error: 'Reset token and new password are required' }, 400);
    }
    if (newPassword.length < 6) {
      return c.json({ error: 'New password must be at least 6 characters long' }, 400);
    }

    const [record] = await db.select().from(verificationCodes)
      .where(and(eq(verificationCodes.code, token), eq(verificationCodes.type, 'password_reset')))
      .limit(1);

    if (!record) {
      return c.json({ error: 'Invalid or expired password reset link' }, 400);
    }

    if (new Date(record.expiresAt) < new Date()) {
      return c.json({ error: 'Password reset link has expired. Please request a new one.' }, 400);
    }

    const [user] = await db.select().from(users).where(eq(users.id, record.userId)).limit(1);
    if (!user) return c.json({ error: 'User account not found' }, 404);

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await db.update(users).set({ passwordHash, updatedAt: new Date().toISOString() }).where(eq(users.id, user.id));
    await db.delete(verificationCodes).where(eq(verificationCodes.id, record.id));

    const jwtToken = generateToken(user);
    return c.json({
      success: true,
      message: 'Password reset successfully! You are now logged in.',
      user: sanitizeUser(user),
      token: jwtToken,
    });
  } catch (err) {
    console.error('Reset password error:', err);
    return c.json({ error: 'Failed to reset password: ' + err.message }, 500);
  }
});

export default app;
