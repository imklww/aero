import {
  generateOpaqueToken,
  hashPassword,
  hashToken,
  verifyPassword
} from "./security.mjs";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const GENERIC_LOGIN_ERROR = "Invalid account or password.";

function normalizeIdentifier(identifier) {
  return identifier.trim().toLowerCase();
}

function validIdentifier(identifier) {
  return (
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(identifier) ||
    /^[a-z0-9._-]{3,64}$/u.test(identifier)
  );
}

function publicAccount(row) {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    displayName: row.display_name,
    roles: row.roles ?? []
  };
}

export function createAuthService(database, config) {
  async function findLoginAccount(identifier) {
    const result = await database.query(
      `
        SELECT
          a.id,
          a.username,
          a.email,
          a.display_name,
          a.status,
          c.password_hash,
          c.failed_attempts,
          c.locked_until,
          COALESCE(
            array_agg(r.role ORDER BY r.role)
              FILTER (WHERE r.role IS NOT NULL),
            ARRAY[]::text[]
          ) AS roles
        FROM aero.accounts a
        LEFT JOIN aero.account_password_credentials c
          ON c.account_id = a.id
        LEFT JOIN aero.account_roles r
          ON r.account_id = a.id
        WHERE lower(a.email) = $1
          OR lower(a.username) = $1
        GROUP BY a.id, c.account_id
      `,
      [identifier]
    );
    return result.rows[0] ?? null;
  }

  async function recordFailedLogin(account) {
    if (!account) return;

    await database.query(
      `
        UPDATE aero.account_password_credentials
        SET
          failed_attempts = failed_attempts + 1,
          locked_until = CASE
            WHEN failed_attempts + 1 >= $2
              THEN now() + ($3 * interval '1 minute')
            ELSE locked_until
          END
        WHERE account_id = $1
      `,
      [account.id, MAX_FAILED_ATTEMPTS, LOCK_MINUTES]
    );

    await database.query(
      `
        INSERT INTO aero.audit_events (account_id, action, metadata)
        VALUES ($1, 'login_failed', '{"method":"password"}'::jsonb)
      `,
      [account.id]
    );
  }

  async function createSession(account) {
    const accessToken = generateOpaqueToken(32);
    const refreshToken = generateOpaqueToken(48);
    const accessTokenHash = hashToken(accessToken);
    const refreshTokenHash = hashToken(refreshToken);

    const result = await database.transaction(async (client) => {
      await client.query(
        `
          UPDATE aero.account_password_credentials
          SET failed_attempts = 0, locked_until = NULL
          WHERE account_id = $1
        `,
        [account.id]
      );

      const sessionResult = await client.query(
        `
          INSERT INTO aero.sessions (
            account_id,
            refresh_token_hash,
            expires_at,
            last_used_at
          )
          VALUES (
            $1,
            $2,
            now() + ($3 * interval '1 day'),
            now()
          )
          RETURNING id, expires_at
        `,
        [account.id, refreshTokenHash, config.refreshTokenDays]
      );

      const accessResult = await client.query(
        `
          INSERT INTO aero.access_tokens (
            session_id,
            token_hash,
            expires_at
          )
          VALUES (
            $1,
            $2,
            now() + ($3 * interval '1 minute')
          )
          RETURNING expires_at
        `,
        [
          sessionResult.rows[0].id,
          accessTokenHash,
          config.accessTokenMinutes
        ]
      );

      await client.query(
        `
          INSERT INTO aero.audit_events (
            account_id,
            session_id,
            action,
            metadata
          )
          VALUES (
            $1,
            $2,
            'login_succeeded',
            '{"method":"password"}'::jsonb
          )
        `,
        [account.id, sessionResult.rows[0].id]
      );

      return {
        accessTokenExpiresAt: accessResult.rows[0].expires_at,
        refreshTokenExpiresAt: sessionResult.rows[0].expires_at
      };
    });

    return {
      accessToken,
      accessTokenExpiresAt: result.accessTokenExpiresAt,
      refreshToken,
      refreshTokenExpiresAt: result.refreshTokenExpiresAt,
      account: publicAccount(account)
    };
  }

  async function login(identifierInput, password) {
    const identifier = normalizeIdentifier(identifierInput);
    if (!validIdentifier(identifier) || typeof password !== "string") {
      return { ok: false, status: 400, message: "Account and password are required." };
    }
    const minimumPasswordLength = config.allowWeakDevPasswords ? 3 : 8;
    if (password.length < minimumPasswordLength || password.length > 256) {
      return { ok: false, status: 401, message: GENERIC_LOGIN_ERROR };
    }

    const account = await findLoginAccount(identifier);
    if (!account?.password_hash) {
      await hashPassword(password);
      return { ok: false, status: 401, message: GENERIC_LOGIN_ERROR };
    }

    if (account.status !== "active") {
      return { ok: false, status: 403, message: "This account is not active." };
    }

    if (account.locked_until && new Date(account.locked_until) > new Date()) {
      return {
        ok: false,
        status: 429,
        message: "This account is temporarily locked. Try again later."
      };
    }

    const passwordMatches = await verifyPassword(
      password,
      account.password_hash
    );
    if (!passwordMatches) {
      await recordFailedLogin(account);
      return { ok: false, status: 401, message: GENERIC_LOGIN_ERROR };
    }

    return { ok: true, status: 200, value: await createSession(account) };
  }

  async function authenticate(accessToken) {
    if (!accessToken) return null;

    const result = await database.query(
      `
        UPDATE aero.access_tokens token
        SET last_used_at = now()
        FROM aero.sessions session, aero.accounts account
        WHERE token.token_hash = $1
          AND token.session_id = session.id
          AND session.account_id = account.id
          AND token.revoked_at IS NULL
          AND token.expires_at > now()
          AND session.revoked_at IS NULL
          AND session.expires_at > now()
          AND account.status = 'active'
        RETURNING
          token.session_id,
          account.id,
          account.email,
          account.display_name
      `,
      [hashToken(accessToken)]
    );

    const row = result.rows[0];
    if (!row) return null;

    const rolesResult = await database.query(
      `
        SELECT role
        FROM aero.account_roles
        WHERE account_id = $1
        ORDER BY role
      `,
      [row.id]
    );

    return {
      sessionId: row.session_id,
      account: {
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        roles: rolesResult.rows.map((roleRow) => roleRow.role)
      }
    };
  }

  async function refresh(refreshToken) {
    if (!refreshToken) {
      return { ok: false, status: 401, message: "Invalid refresh token." };
    }

    const currentHash = hashToken(refreshToken);
    const newRefreshToken = generateOpaqueToken(48);
    const newAccessToken = generateOpaqueToken(32);

    const result = await database.transaction(async (client) => {
      const sessionResult = await client.query(
        `
          SELECT session.id, session.account_id
          FROM aero.sessions session
          JOIN aero.accounts account ON account.id = session.account_id
          WHERE session.refresh_token_hash = $1
            AND session.revoked_at IS NULL
            AND session.expires_at > now()
            AND account.status = 'active'
          FOR UPDATE OF session
        `,
        [currentHash]
      );

      const session = sessionResult.rows[0];
      if (!session) return null;

      const sessionUpdate = await client.query(
        `
          UPDATE aero.sessions
          SET
            refresh_token_hash = $2,
            last_used_at = now(),
            expires_at = now() + ($3 * interval '1 day')
          WHERE id = $1
          RETURNING expires_at
        `,
        [
          session.id,
          hashToken(newRefreshToken),
          config.refreshTokenDays
        ]
      );

      const accessResult = await client.query(
        `
          INSERT INTO aero.access_tokens (
            session_id,
            token_hash,
            expires_at
          )
          VALUES (
            $1,
            $2,
            now() + ($3 * interval '1 minute')
          )
          RETURNING expires_at
        `,
        [session.id, hashToken(newAccessToken), config.accessTokenMinutes]
      );

      return {
        accountId: session.account_id,
        accessTokenExpiresAt: accessResult.rows[0].expires_at,
        refreshTokenExpiresAt: sessionUpdate.rows[0].expires_at
      };
    });

    if (!result) {
      return { ok: false, status: 401, message: "Invalid refresh token." };
    }

    return {
      ok: true,
      status: 200,
      value: {
        accessToken: newAccessToken,
        accessTokenExpiresAt: result.accessTokenExpiresAt,
        refreshToken: newRefreshToken,
        refreshTokenExpiresAt: result.refreshTokenExpiresAt
      }
    };
  }

  async function logout(accessToken) {
    const authenticated = await authenticate(accessToken);
    if (!authenticated) return false;

    await database.transaction(async (client) => {
      await client.query(
        "UPDATE aero.sessions SET revoked_at = now() WHERE id = $1",
        [authenticated.sessionId]
      );
      await client.query(
        `
          UPDATE aero.access_tokens
          SET revoked_at = now()
          WHERE session_id = $1 AND revoked_at IS NULL
        `,
        [authenticated.sessionId]
      );
      await client.query(
        `
          INSERT INTO aero.audit_events (
            account_id,
            session_id,
            action
          )
          VALUES ($1, $2, 'logout')
        `,
        [authenticated.account.id, authenticated.sessionId]
      );
    });

    return true;
  }

  return { login, authenticate, refresh, logout };
}
