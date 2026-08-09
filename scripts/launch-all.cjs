"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");
const process = require("node:process");
const { spawn, spawnSync } = require("node:child_process");

const projectRoot = path.resolve(__dirname, "..");
const developmentEnvPath = path.join(projectRoot, ".env.development");
const localEnvPath = path.join(projectRoot, ".env.local");
const warmupScript = path.join(__dirname, "warmup-routes.cjs");
const smokeMode = process.argv.includes("--smoke");

function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const values = {};
  for (const rawLine of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) continue;
    let [, key, value] = match;
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

function ensureLocalToken() {
  const current = readEnvFile(localEnvPath);
  if (current.LOCAL_ASSISTANT_TOKEN) return current;

  const token = crypto.randomBytes(32).toString("hex");
  const existing = fs.existsSync(localEnvPath)
    ? fs.readFileSync(localEnvPath, "utf8").replace(/\s*$/, "")
    : "";
  const next = `${existing ? `${existing}\r\n` : ""}LOCAL_ASSISTANT_TOKEN=${token}\r\n`;
  fs.writeFileSync(localEnvPath, next, { encoding: "utf8", mode: 0o600 });
  console.log("[启动器] 已自动建立本机安全令牌。");
  return readEnvFile(localEnvPath);
}

function requirePort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("FRONTEND_PORT 配置不正确。");
  }
  return port;
}

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: "127.0.0.1", port });
    socket.setTimeout(800);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    const finish = () => {
      socket.destroy();
      resolve(false);
    };
    socket.once("timeout", finish);
    socket.once("error", finish);
  });
}

async function readHealth(controlUrl) {
  try {
    const response = await fetch(`${controlUrl}/api/assistant/health`, {
      cache: "no-store"
    });
    if (!response.ok) return null;
    const result = await response.json();
    return typeof result?.online === "boolean" ? result : null;
  } catch {
    return null;
  }
}

async function waitForWebsite(controlUrl, timeoutMs = 90_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const health = await readHealth(controlUrl);
    if (health) return health;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("网页启动超时，请检查端口或错误日志。");
}

async function waitForAssistant(controlUrl, timeoutMs = 25_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const health = await readHealth(controlUrl);
    if (health?.online) return health;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("本地发布助手没有成功连接网页。");
}

function ensureDependencies() {
  const nextCli = path.join(
    projectRoot,
    "node_modules",
    "next",
    "dist",
    "bin",
    "next"
  );
  if (!fs.existsSync(nextCli)) {
    console.log("[启动器] 首次运行，正在安装项目依赖……");
    const npmInstall = spawnSync("npm.cmd", ["install"], {
      cwd: projectRoot,
      stdio: "inherit"
    });
    if (npmInstall.status !== 0) throw new Error("项目依赖安装失败。");
  }

  const { chromium } = require("playwright");
  if (!fs.existsSync(chromium.executablePath())) {
    console.log("[启动器] 首次运行，正在安装专用浏览器，请稍候……");
    const playwrightCli = path.join(
      projectRoot,
      "node_modules",
      "playwright",
      "cli.js"
    );
    const browserInstall = spawnSync(
      process.execPath,
      [playwrightCli, "install", "chromium"],
      { cwd: projectRoot, stdio: "inherit" }
    );
    if (browserInstall.status !== 0) throw new Error("专用浏览器安装失败。");
  }

  return nextCli;
}

function openAssistantPage(controlUrl) {
  const child = spawn("explorer.exe", [`${controlUrl}/assistant`], {
    detached: true,
    stdio: "ignore"
  });
  child.unref();
}

function startRouteWarmup(environment) {
  const warmup = spawn(process.execPath, [warmupScript], {
    cwd: projectRoot,
    env: environment,
    stdio: "inherit"
  });
  warmup.once("error", (error) => {
    console.warn(`[启动器] 无法启动侧栏预热：${error.message}`);
  });
  return warmup;
}

async function main() {
  if (!fs.existsSync(developmentEnvPath)) {
    throw new Error("缺少 .env.development，无法读取项目端口。");
  }

  const localEnv = ensureLocalToken();
  const developmentEnv = readEnvFile(developmentEnvPath);
  const environment = {
    ...process.env,
    ...developmentEnv,
    ...localEnv,
    ...(smokeMode ? { LOCAL_ASSISTANT_SMOKE_MODE: "1" } : {})
  };
  const port = requirePort(environment.FRONTEND_PORT);
  const controlUrl = environment.LOCAL_ASSISTANT_CONTROL_URL;
  if (!controlUrl) throw new Error("缺少 LOCAL_ASSISTANT_CONTROL_URL。");

  const nextCli = ensureDependencies();
  let webProcess = null;
  let assistantProcess = null;
  let warmupProcess = null;
  let stopping = false;

  const shutdown = () => {
    if (stopping) return;
    stopping = true;
    if (warmupProcess && !warmupProcess.killed) warmupProcess.kill("SIGTERM");
    if (assistantProcess && !assistantProcess.killed) assistantProcess.kill("SIGTERM");
    if (webProcess && !webProcess.killed) webProcess.kill("SIGTERM");
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  process.once("SIGHUP", shutdown);

  try {
    const portAlreadyOpen = await isPortOpen(port);
    if (portAlreadyOpen) {
      const existingHealth = await readHealth(controlUrl);
      if (!existingHealth) {
        throw new Error(`端口 ${port} 已被其他程序占用，为安全起见未自动关闭它。`);
      }
      console.log("[启动器] 网页已经运行，继续连接本地助手。");
    } else {
      console.log("[启动器] 正在启动网页……");
      webProcess = spawn(
        process.execPath,
        [
          nextCli,
          "dev",
          "--hostname",
          environment.FRONTEND_HOST,
          "--port",
          String(port)
        ],
        {
          cwd: projectRoot,
          env: environment,
          stdio: "inherit"
        }
      );
      await waitForWebsite(controlUrl);
      if (!smokeMode) warmupProcess = startRouteWarmup(environment);
    }

    const health = await readHealth(controlUrl);
    if (!health?.online) {
      console.log("[启动器] 正在启动本地发布助手……");
      assistantProcess = spawn(
        process.execPath,
        [path.join(projectRoot, "local-assistant", "runner.cjs")],
        {
          cwd: projectRoot,
          env: environment,
          stdio: "inherit"
        }
      );
      await waitForAssistant(controlUrl);
    } else {
      console.log("[启动器] 本地发布助手已经在线。");
    }

    console.log("");
    console.log("==============================================");
    console.log("  筑文矩阵已经启动，可以开始使用。");
    console.log("  保持这个窗口打开；关闭窗口即可停止本次运行。");
    console.log("==============================================");
    console.log("");

    if (smokeMode) {
      shutdown();
      return;
    }

    openAssistantPage(controlUrl);

    await new Promise((resolve, reject) => {
      const children = [webProcess, assistantProcess].filter(Boolean);
      if (!children.length) {
        resolve();
        return;
      }
      for (const child of children) {
        child.once("error", reject);
        child.once("exit", (code) => {
          if (!stopping && code && code !== 0) {
            reject(new Error(`运行组件异常退出，退出码 ${code}。`));
          }
        });
      }
    });
  } catch (error) {
    shutdown();
    throw error;
  }
}

main().catch((error) => {
  console.error(`[启动器] 启动失败：${error instanceof Error ? error.message : "未知错误"}`);
  process.exitCode = 1;
});
