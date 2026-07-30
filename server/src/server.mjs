import http from "node:http";
import { createAssetService } from "./asset-service.mjs";
import { createAuthService } from "./auth-service.mjs";
import { getConfig } from "./config.mjs";
import { createDatabase } from "./database.mjs";
import { createLearningService } from "./learning-service.mjs";

const MAX_BODY_BYTES = 16 * 1024;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_ATTEMPT_LIMIT = 20;
const loginAttempts = new Map();

function json(response, status, value) {
  const body = JSON.stringify(value);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer"
  });
  response.end(body);
}

function binary(response, asset) {
  response.writeHead(200, {
    "Content-Type": asset.manifest.mimeType,
    "Content-Length": asset.data.length,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Asset-Key": asset.manifest.key,
    "X-Asset-Version": String(asset.manifest.version),
    "X-Asset-SHA256": asset.manifest.sha256
  });
  response.end(asset.data);
}

async function readJson(request) {
  const chunks = [];
  let size = 0;

  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error("Request body is too large.");
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }

  if (chunks.length === 0) return {};

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    const error = new Error("Request body must be valid JSON.");
    error.status = 400;
    throw error;
  }
}

function bearerToken(request) {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) return null;
  return authorization.slice("Bearer ".length).trim() || null;
}

function loginRateLimited(request) {
  const key = request.socket.remoteAddress ?? "unknown";
  const now = Date.now();
  const current = loginAttempts.get(key);

  if (!current || current.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return false;
  }

  current.count += 1;
  return current.count > LOGIN_ATTEMPT_LIMIT;
}

const config = getConfig();
const database = createDatabase(config.databaseUrl);
const auth = createAuthService(database, config);
const assets = createAssetService(database);
const learning = createLearningService(database);

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", "http://aero.local");

    if (request.method === "GET" && url.pathname === "/health") {
      await database.query("SELECT 1");
      json(response, 200, { status: "ok" });
      return;
    }

    if (request.method === "POST" && url.pathname === "/v1/auth/login") {
      if (loginRateLimited(request)) {
        json(response, 429, { error: "Too many login attempts." });
        return;
      }

      const body = await readJson(request);
      const result = await auth.login(
        body.username ?? "",
        body.password
      );
      json(
        response,
        result.status,
        result.ok ? result.value : { error: result.message }
      );
      return;
    }

    if (request.method === "POST" && url.pathname === "/v1/auth/refresh") {
      const body = await readJson(request);
      const result = await auth.refresh(body.refreshToken);
      json(
        response,
        result.status,
        result.ok ? result.value : { error: result.message }
      );
      return;
    }

    if (request.method === "POST" && url.pathname === "/v1/auth/logout") {
      const loggedOut = await auth.logout(bearerToken(request));
      json(
        response,
        loggedOut ? 200 : 401,
        loggedOut ? { status: "logged_out" } : { error: "Unauthorized." }
      );
      return;
    }

    if (request.method === "GET" && url.pathname === "/v1/me") {
      const authenticated = await auth.authenticate(bearerToken(request));
      json(
        response,
        authenticated ? 200 : 401,
        authenticated
          ? { account: authenticated.account }
          : { error: "Unauthorized." }
      );
      return;
    }

    if (request.method === "GET" && url.pathname === "/v1/catalog") {
      const authenticated = await auth.authenticate(bearerToken(request));
      if (!authenticated) {
        json(response, 401, { error: "Unauthorized." });
        return;
      }
      json(response, 200, {
        assets: await assets.catalog(authenticated.account.id)
      });
      return;
    }

    if (url.pathname === "/v1/learning") {
      const authenticated = await auth.authenticate(bearerToken(request));
      if (!authenticated) {
        json(response, 401, { error: "Unauthorized." });
        return;
      }

      if (request.method === "GET") {
        json(
          response,
          200,
          await learning.summary(authenticated.account.id)
        );
        return;
      }
    }

    if (
      request.method === "POST" &&
      (
        url.pathname === "/v1/learning/activity" ||
        url.pathname === "/v1/learning/revision"
      )
    ) {
      const authenticated = await auth.authenticate(bearerToken(request));
      if (!authenticated) {
        json(response, 401, { error: "Unauthorized." });
        return;
      }

      const body = await readJson(request);
      const result = url.pathname.endsWith("/activity")
        ? await learning.recordActivity(authenticated.account.id, body)
        : await learning.recordRevision(authenticated.account.id, body);
      json(
        response,
        result.status,
        result.ok ? result.value : { error: result.message }
      );
      return;
    }

    const assetRoute = url.pathname.match(
      /^\/v1\/assets\/([^/]+)\/(manifest|content)$/u
    );
    if (request.method === "GET" && assetRoute) {
      const authenticated = await auth.authenticate(bearerToken(request));
      if (!authenticated) {
        json(response, 401, { error: "Unauthorized." });
        return;
      }

      const logicalKey = decodeURIComponent(assetRoute[1]);
      if (assetRoute[2] === "manifest") {
        const result = await assets.manifest(
          authenticated.account.id,
          logicalKey
        );
        json(
          response,
          result.status,
          result.status === 200
            ? result.value
            : { error: result.status === 403 ? "Forbidden." : "Not found." }
        );
        return;
      }

      const result = await assets.content(
        authenticated.account.id,
        authenticated.sessionId,
        logicalKey
      );
      if (result.status !== 200) {
        json(response, result.status, {
          error: result.status === 403 ? "Forbidden." : "Not found."
        });
        return;
      }
      binary(response, result);
      return;
    }

    json(response, 404, { error: "Not found." });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status === 500) console.error("Request failed", error);
    json(response, status, {
      error: status === 500 ? "Internal server error." : error.message
    });
  }
});

server.requestTimeout = 15_000;
server.headersTimeout = 10_000;
server.keepAliveTimeout = 5_000;

server.listen(config.port, config.host, () => {
  console.log(`Aero authentication API listening on ${config.host}:${config.port}`);
});

async function shutdown() {
  server.close(async () => {
    await database.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
