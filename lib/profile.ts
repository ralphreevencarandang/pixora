import { pool } from "@/lib/db";
import {
  getSignInMethodLabels,
  splitFullName,
} from "@/lib/profile-display";
import { getStorageSignedUrl } from "@/lib/storage";

export type AccountIdentity = {
  id: string;
  name: string | null;
  email: string;
  hasPassword: boolean;
  oauthProviders: string[];
};

export type AccountProfile = {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  hasPassword: boolean;
  oauthProviders: string[];
  signInMethods: string[];
  avatarUrl: string | null;
};

type IdentityRow = {
  id: string;
  name: string | null;
  email: string;
  has_password: boolean;
  oauth_providers: string[];
};

type SessionUser = {
  id: string;
  email?: string | null;
  name?: string | null;
};

export async function getAccountIdentity(userId: string): Promise<AccountIdentity | null> {
  const result = await pool.query<IdentityRow>(
    `SELECT u.id,
       u.name,
       u.email,
       EXISTS (
         SELECT 1 FROM neon_auth.account a
         WHERE a."userId" = u.id AND a."providerId" = 'credential' AND a.password IS NOT NULL
       ) AS has_password,
       COALESCE((
         SELECT array_agg(DISTINCT a."providerId" ORDER BY a."providerId")
         FROM neon_auth.account a
         WHERE a."userId" = u.id AND a."providerId" IN ('google', 'github')
       ), ARRAY[]::text[]) AS oauth_providers
     FROM neon_auth."user" u
     WHERE u.id = $1
     LIMIT 1`,
    [userId],
  );
  const row = result.rows[0];
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    hasPassword: row.has_password,
    oauthProviders: row.oauth_providers ?? [],
  };
}

export async function getProfileForUser(user: SessionUser): Promise<AccountProfile> {
  const [identityResult, profileResult] = await Promise.all([
    pool.query<IdentityRow>(
      `SELECT u.id,
         u.name,
         u.email,
         EXISTS (
           SELECT 1 FROM neon_auth.account a
           WHERE a."userId" = u.id AND a."providerId" = 'credential' AND a.password IS NOT NULL
         ) AS has_password,
         COALESCE((
           SELECT array_agg(DISTINCT a."providerId" ORDER BY a."providerId")
           FROM neon_auth.account a
           WHERE a."userId" = u.id AND a."providerId" IN ('google', 'github')
         ), ARRAY[]::text[]) AS oauth_providers
       FROM neon_auth."user" u
       WHERE u.id = $1
       LIMIT 1`,
      [user.id],
    ),
    pool.query<{ avatar_storage_key: string | null }>(
      "SELECT avatar_storage_key FROM user_profiles WHERE user_id = $1 LIMIT 1",
      [user.id],
    ),
  ]);

  const identity = identityResult.rows[0];
  const fullName = (identity?.name ?? user.name ?? "").trim();
  const email = identity?.email ?? user.email ?? "";
  const hasPassword = identity?.has_password ?? false;
  const oauthProviders = identity?.oauth_providers ?? [];
  const avatarKey = profileResult.rows[0]?.avatar_storage_key ?? null;

  let avatarUrl: string | null = null;
  if (avatarKey) {
    try {
      avatarUrl = await getStorageSignedUrl(avatarKey);
    } catch (error) {
      console.error("Could not create a profile picture URL.", error);
    }
  }

  return {
    ...splitFullName(fullName),
    fullName,
    email,
    hasPassword,
    oauthProviders,
    signInMethods: getSignInMethodLabels({ hasPassword, oauthProviders }),
    avatarUrl,
  };
}

export async function replaceAvatarStorageKey(userId: string, storageKey: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const existing = await client.query<{ avatar_storage_key: string | null }>(
      "SELECT avatar_storage_key FROM user_profiles WHERE user_id = $1 FOR UPDATE",
      [userId],
    );
    await client.query(
      `INSERT INTO user_profiles (user_id, avatar_storage_key, updated_at)
       VALUES ($1, $2, now())
       ON CONFLICT (user_id) DO UPDATE SET
         avatar_storage_key = EXCLUDED.avatar_storage_key,
         updated_at = now()`,
      [userId, storageKey],
    );
    await client.query("COMMIT");
    return existing.rows[0]?.avatar_storage_key ?? null;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
