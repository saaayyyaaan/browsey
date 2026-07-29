import { sqliteTable, text, integer, uniqueIndex, index } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// ── Users ────────────────────────────────────────────────────────────────────
export const users = sqliteTable('users', {
  id:            text('id').primaryKey(),
  username:      text('username').notNull(),
  displayName:   text('display_name').notNull(),
  email:         text('email'),
  passwordHash:  text('password_hash'),
  bio:           text('bio').default(''),
  avatarUrl:     text('avatar_url').default(''),
  bannerUrl:     text('banner_url').default(''),
  role:          text('role', { enum: ['user', 'admin', 'moderator'] }).default('user').notNull(),
  isVerified:    integer('is_verified', { mode: 'boolean' }).default(false).notNull(),
  twoFactorEnabled: integer('two_factor_enabled', { mode: 'boolean' }).default(false).notNull(),
  backupCode:       text('backup_code'),
  backupCodeUsedAt: text('backup_code_used_at'),
  totpEnabled:      integer('totp_enabled', { mode: 'boolean' }).default(false).notNull(),
  totpSecret:       text('totp_secret'),
  totpVerifiedAt:   text('totp_verified_at'),
  createdAt:     text('created_at').default(sql`(datetime('now'))`).notNull(),
  updatedAt:     text('updated_at').default(sql`(datetime('now'))`).notNull(),
  deletedAt:     text('deleted_at'),
}, (t) => [
  uniqueIndex('users_username_idx').on(t.username),
  uniqueIndex('users_email_idx').on(t.email),
]);

// ── Passkeys (WebAuthn / FIDO2) ──────────────────────────────────────────────
export const userPasskeys = sqliteTable('user_passkeys', {
  id:           text('id').primaryKey(),
  userId:       text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  credentialId: text('credential_id').notNull(),
  publicKey:    text('public_key').notNull(),
  counter:      integer('counter').default(0).notNull(),
  deviceType:   text('device_type').default('singleDevice'),
  backedUp:     integer('backed_up', { mode: 'boolean' }).default(false),
  transports:   text('transports'), // JSON string array
  name:         text('name').default('Passkey'),
  createdAt:    text('created_at').default(sql`(datetime('now'))`).notNull(),
  lastUsedAt:   text('last_used_at'),
}, (t) => [
  uniqueIndex('up_credential_idx').on(t.credentialId),
  index('up_user_idx').on(t.userId),
]);

// ── User Social Links ───────────────────────────────────────────────────────
export const userSocialLinks = sqliteTable('user_social_links', {
  id:       text('id').primaryKey(),
  userId:   text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  platform: text('platform').notNull(), // 'github','instagram','x','facebook','linkedin','website','youtube','discord','tiktok','other'
  url:      text('url').notNull(),
}, (t) => [
  uniqueIndex('usl_unique_idx').on(t.userId, t.platform),
  index('usl_user_idx').on(t.userId),
]);

// ── Verification Codes (Lazy Email Verification) ────────────────────────────
export const verificationCodes = sqliteTable('verification_codes', {
  id:        text('id').primaryKey(),
  userId:    text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  email:     text('email').notNull(),
  code:      text('code').notNull(),
  type:      text('type').default('email_verify').notNull(),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  index('vc_user_idx').on(t.userId),
  index('vc_code_idx').on(t.userId, t.code),
]);

// ── Auth Accounts (external OAuth) ───────────────────────────────────────────
export const authAccounts = sqliteTable('auth_accounts', {
  id:                text('id').primaryKey(),
  userId:            text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider:          text('provider').notNull(), // 'google', 'github', etc.
  providerAccountId: text('provider_account_id').notNull(),
  createdAt:         text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  uniqueIndex('auth_provider_account_idx').on(t.provider, t.providerAccountId),
  index('auth_user_idx').on(t.userId),
]);

// ── Badges ───────────────────────────────────────────────────────────────────
export const badges = sqliteTable('badges', {
  id:          text('id').primaryKey(),
  name:        text('name').notNull(),
  icon:        text('icon').notNull(),
  description: text('description').default(''),
});

// ── User Badges (many-to-many) ───────────────────────────────────────────────
export const userBadges = sqliteTable('user_badges', {
  id:       text('id').primaryKey(),
  userId:   text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  badgeId:  text('badge_id').notNull().references(() => badges.id, { onDelete: 'cascade' }),
  earnedAt: text('earned_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  uniqueIndex('user_badge_unique_idx').on(t.userId, t.badgeId),
  index('user_badges_user_idx').on(t.userId),
]);
