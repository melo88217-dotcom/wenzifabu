"use strict";

const warmupRoutes = [
  "/assistant",
  "/",
  "/articles",
  "/articles/new",
  "/distribution",
  "/tasks",
  "/accounts",
  "/settings"
];

const startupTimeoutMs = 90_000;
const retryDelayMs = 300;

function requirePort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("FRONTEND_PORT must be an integer from 1 to 65535.");
  }
  return port;
}

function localHost(host) {
  if (host === "0.0.0.0" || host === "::") return "127.0.0.1";
  return host;
}

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function request(url) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }
}

async function waitForServer(baseUrl) {
  const deadline = Date.now() + startupTimeoutMs;
  let lastError = null;

  while (Date.now() < deadline) {
    try {
      await request(`${baseUrl}/`);
      return;
    } catch (error) {
      lastError = error;
      await delay(retryDelayMs);
    }
  }

  throw new Error(
    `Timed out waiting for the development server${
      lastError instanceof Error ? `: ${lastError.message}` : ""
    }`
  );
}

async function main() {
  const host = process.env.FRONTEND_HOST;
  const port = requirePort(process.env.FRONTEND_PORT);
  if (!host) throw new Error("FRONTEND_HOST is required.");

  const baseUrl = `http://${localHost(host)}:${port}`;
  console.log("[route-warmup] Precompiling sidebar pages in the background...");
  await waitForServer(baseUrl);

  const results = await Promise.allSettled(
    warmupRoutes.slice(1).map((route) => request(`${baseUrl}${route}`))
  );
  const failed = results.filter((result) => result.status === "rejected");

  if (failed.length > 0) {
    throw new Error(`${failed.length} sidebar page(s) could not be precompiled.`);
  }

  console.log("[route-warmup] Sidebar pages are ready.");
}

main().catch((error) => {
  console.warn(
    `[route-warmup] Sidebar warmup skipped: ${
      error instanceof Error ? error.message : "unknown error"
    }`
  );
});
