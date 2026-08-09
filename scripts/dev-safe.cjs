"use strict";

const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");
const { spawn } = require("node:child_process");

const projectRoot = path.resolve(__dirname, "..");
const envPath = path.join(projectRoot, ".env.development");
const warmupScript = path.join(__dirname, "warmup-routes.cjs");

function fail(message) {
  console.error(`[dev:safe] ${message}`);
  process.exit(1);
}

function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    fail(`Missing ${path.basename(filePath)}. Use Local Project Launcher to assign ports first.`);
  }

  const values = {};
  for (const rawLine of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) continue;

    let [, key, value] = match;
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

function requirePort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    fail(`FRONTEND_PORT must be an integer from 1 to 65535; received ${JSON.stringify(value)}.`);
  }
  return port;
}

function assertPortAvailable(port) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", () => reject(new Error(`Port ${port} is already in use.`)));
    server.once("listening", () => server.close(resolve));
    server.listen(port, "127.0.0.1");
  });
}

function startRouteWarmup(environment) {
  const warmup = spawn(process.execPath, [warmupScript], {
    cwd: projectRoot,
    env: environment,
    stdio: "inherit"
  });
  warmup.once("error", (error) => {
    console.warn(`[dev:safe] Could not start sidebar warmup: ${error.message}`);
  });
  return warmup;
}

async function main() {
  const fileEnv = readEnvFile(envPath);
  const host = fileEnv.FRONTEND_HOST;
  const port = requirePort(fileEnv.FRONTEND_PORT);

  if (!host) {
    fail("FRONTEND_HOST is required in .env.development.");
  }

  try {
    await assertPortAvailable(port);
  } catch (error) {
    fail(error.message);
  }

  console.log(`[dev:safe] Starting Next.js at http://${host}:${port}`);
  const nextCli = path.join(projectRoot, "node_modules", "next", "dist", "bin", "next");
  if (!fs.existsSync(nextCli)) {
    fail("Next.js is not installed. Run npm install before starting the project.");
  }

  const environment = { ...process.env, ...fileEnv };
  const child = spawn(
    process.execPath,
    [nextCli, "dev", "--hostname", host, "--port", String(port)],
    {
      cwd: projectRoot,
      env: environment,
      stdio: "inherit"
    }
  );

  child.once("error", (error) => fail(`Could not start Next.js: ${error.message}`));
  const warmup = startRouteWarmup(environment);
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
    process.once(signal, () => {
      if (!warmup.killed) warmup.kill(signal);
      child.kill(signal);
    });
  }
  child.once("exit", (code, signal) => {
    if (!warmup.killed) warmup.kill("SIGTERM");
    if (signal) {
      console.error(`[dev:safe] Next.js stopped by ${signal}.`);
      process.exit(1);
    }
    process.exit(code ?? 1);
  });
}

main();
