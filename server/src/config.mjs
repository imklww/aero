import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const serverRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

export function loadEnvironmentFile(fileName) {
  const filePath = path.join(serverRoot, fileName);
  if (!fs.existsSync(filePath)) return;

  for (const rawLine of fs.readFileSync(filePath, "utf8").split(/\r?\n/u)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const separator = line.indexOf("=");
    if (separator < 1) continue;

    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvironmentFile(".env.local");

function positiveInteger(name, fallback) {
  const parsed = Number.parseInt(process.env[name] ?? String(fallback), 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return parsed;
}

function booleanValue(name, fallback = false) {
  const value = process.env[name];
  if (value === undefined) return fallback;
  if (value === "true") return true;
  if (value === "false") return false;
  throw new Error(`${name} must be true or false`);
}

export function getConfig() {
  const databaseUrl = process.env.AERO_DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "AERO_DATABASE_URL is required; copy server/.env.example to .env.local"
    );
  }

  return {
    databaseUrl,
    host: process.env.AERO_SERVER_HOST ?? "127.0.0.1",
    port: positiveInteger("AERO_SERVER_PORT", 8787),
    accessTokenMinutes: positiveInteger("AERO_ACCESS_TOKEN_MINUTES", 15),
    refreshTokenDays: positiveInteger("AERO_REFRESH_TOKEN_DAYS", 30),
    allowWeakDevPasswords: booleanValue("AERO_ALLOW_WEAK_DEV_PASSWORDS")
  };
}
