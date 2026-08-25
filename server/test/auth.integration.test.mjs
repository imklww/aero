import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import test from "node:test";
import { getConfig, loadEnvironmentFile } from "../src/config.mjs";
import { createDatabase } from "../src/database.mjs";
import { hashPassword } from "../src/security.mjs";
import {
  normalizeUsername,
  validPassword,
  validUsername
} from "../src/credential-policy.mjs";

loadEnvironmentFile(".env.bootstrap.local");

const baseUrl = `http://127.0.0.1:${process.env.AERO_SERVER_PORT ?? "8787"}`;
const email = process.env.AERO_BOOTSTRAP_EMAIL;
const username = normalizeUsername(
  process.env.AERO_BOOTSTRAP_USERNAME ?? "admin01"
);
const studentEmail = process.env.AERO_BOOTSTRAP_STUDENT_EMAIL ?? "student@aero.local";
const studentUsername = normalizeUsername(
  process.env.AERO_BOOTSTRAP_STUDENT_USERNAME ?? "student01"
);
const password = process.env.AERO_BOOTSTRAP_PASSWORD;

async function jsonRequest(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const body = await response.json();
  return { response, body };
}

test("password login, refresh, identity and logout", async () => {
  assert.equal(validUsername(username), true);
  assert.equal(validPassword(password), true);

  const health = await jsonRequest("/health");
  assert.equal(health.response.status, 200);
  assert.equal(health.body.status, "ok");

  const rejected = await jsonRequest("/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username,
      password: "Incorrect-Password1!"
    })
  });
  assert.equal(rejected.response.status, 401);

  const rejectedEmail = await jsonRequest("/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: email, password })
  });
  assert.equal(rejectedEmail.response.status, 400);

  const rejectedShortUsername = await jsonRequest("/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "short", password })
  });
  assert.equal(rejectedShortUsername.response.status, 400);

  const rejectedWeakPassword = await jsonRequest("/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password: "password" })
  });
  assert.equal(rejectedWeakPassword.response.status, 401);

  const login = await jsonRequest("/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  assert.equal(login.response.status, 200);
  assert.equal(login.body.account.email, email);
  assert.equal(login.body.account.username, username);
  assert.deepEqual(login.body.account.roles, ["admin", "owner"]);
  assert.ok(login.body.accessToken);
  assert.ok(login.body.refreshToken);

  const studentLogin = await jsonRequest("/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: studentUsername, password })
  });
  assert.equal(studentLogin.response.status, 200);
  assert.equal(studentLogin.body.account.email, studentEmail);
  assert.equal(studentLogin.body.account.username, studentUsername);
  assert.deepEqual(studentLogin.body.account.roles, ["viewer"]);

  const identity = await jsonRequest("/v1/me", {
    headers: { Authorization: `Bearer ${login.body.accessToken}` }
  });
  assert.equal(identity.response.status, 200);
  assert.equal(identity.body.account.username, username);
  assert.equal(identity.body.account.email, email);

  const unauthorizedAsset = await jsonRequest(
    "/v1/assets/tiangong-model/manifest"
  );
  assert.equal(unauthorizedAsset.response.status, 401);

  const catalog = await jsonRequest("/v1/catalog", {
    headers: { Authorization: `Bearer ${login.body.accessToken}` }
  });
  assert.equal(catalog.response.status, 200);
  assert.deepEqual(
    catalog.body.assets.map((asset) => asset.key).sort(),
    ["iss-model", "tiangong-model"]
  );

  const studentCatalog = await jsonRequest("/v1/catalog", {
    headers: { Authorization: `Bearer ${studentLogin.body.accessToken}` }
  });
  assert.equal(studentCatalog.response.status, 200);
  assert.deepEqual(
    studentCatalog.body.assets.map((asset) => asset.key).sort(),
    ["iss-model", "tiangong-model"]
  );

  const manifest = await jsonRequest(
    "/v1/assets/tiangong-model/manifest",
    {
      headers: { Authorization: `Bearer ${login.body.accessToken}` }
    }
  );
  assert.equal(manifest.response.status, 200);
  assert.equal(manifest.body.mimeType, "model/gltf-binary");

  const contentResponse = await fetch(
    `${baseUrl}/v1/assets/tiangong-model/content`,
    {
      headers: { Authorization: `Bearer ${login.body.accessToken}` }
    }
  );
  assert.equal(contentResponse.status, 200);
  const content = Buffer.from(await contentResponse.arrayBuffer());
  assert.equal(content.length, manifest.body.byteSize);
  assert.equal(
    createHash("sha256").update(content).digest("hex"),
    manifest.body.sha256
  );

  const database = createDatabase(getConfig().databaseUrl);
  const unentitledEmail = `asset-test-${randomUUID()}@aero.local`;
  const unentitledUsername = `asset${randomUUID().replaceAll("-", "")}`;
  const temporaryPassword = "Temporary-Test-Password1!";
  try {
    const accountResult = await database.query(
      `
        INSERT INTO aero.accounts (
          email,
          username,
          display_name,
          identity_subject,
          status
        )
        VALUES ($1, $2, 'Asset Test', $3, 'active')
        RETURNING id
      `,
      [
        unentitledEmail,
        unentitledUsername,
        `test:${unentitledEmail}`
      ]
    );
    await database.query(
      `
        INSERT INTO aero.account_password_credentials (
          account_id,
          password_hash
        )
        VALUES ($1, $2)
      `,
      [accountResult.rows[0].id, await hashPassword(temporaryPassword)]
    );

    const unentitledLogin = await jsonRequest("/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: unentitledUsername,
        password: temporaryPassword
      })
    });
    assert.equal(unentitledLogin.response.status, 200);

    const forbiddenAsset = await jsonRequest(
      "/v1/assets/tiangong-model/manifest",
      {
        headers: {
          Authorization: `Bearer ${unentitledLogin.body.accessToken}`
        }
      }
    );
    assert.equal(forbiddenAsset.response.status, 403);
  } finally {
    await database.query("DELETE FROM aero.accounts WHERE lower(email) = $1", [
      unentitledEmail
    ]);
    await database.close();
  }

  const refresh = await jsonRequest("/v1/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: login.body.refreshToken })
  });
  assert.equal(refresh.response.status, 200);
  assert.notEqual(refresh.body.accessToken, login.body.accessToken);
  assert.notEqual(refresh.body.refreshToken, login.body.refreshToken);

  const logout = await jsonRequest("/v1/auth/logout", {
    method: "POST",
    headers: { Authorization: `Bearer ${refresh.body.accessToken}` }
  });
  assert.equal(logout.response.status, 200);

  const afterLogout = await jsonRequest("/v1/me", {
    headers: { Authorization: `Bearer ${refresh.body.accessToken}` }
  });
  assert.equal(afterLogout.response.status, 401);
});
