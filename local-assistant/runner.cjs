"use strict";

const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const process = require("node:process");
const { chromium } = require("playwright");
const {
  LoginRequiredError,
  fillEditor,
  mergeProfiles
} = require("./platforms.cjs");

const root = path.resolve(__dirname, "..");
const version = "local-assistant-1.0.0";

function readEnvFile(file) {
  if (!fs.existsSync(file)) return {};
  const variables = {};
  for (const sourceLine of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = sourceLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) continue;
    let [, key, value] = match;
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    variables[key] = value;
  }
  return variables;
}

function loadConfig() {
  const env = {
    ...readEnvFile(path.join(root, ".env.development")),
    ...readEnvFile(path.join(root, ".env.local")),
    ...process.env
  };
  const required = ["LOCAL_ASSISTANT_CONTROL_URL", "LOCAL_ASSISTANT_TOKEN"];
  const missing = required.filter((key) => !env[key]);
  if (missing.length) {
    throw new Error(`缺少 ${missing.join("、")}。请在未提交的 .env.local 中设置后重试。`);
  }
  const mediaRoot = env.MEDIA_ROOT;
  const profileRoot = env.ASSISTANT_PROFILE_ROOT || (mediaRoot && path.join(mediaRoot, "browser-profiles"));
  if (!profileRoot) {
    throw new Error("缺少 ASSISTANT_PROFILE_ROOT 或 MEDIA_ROOT，无法创建独立浏览器会话。");
  }
  return {
    controlUrl: env.LOCAL_ASSISTANT_CONTROL_URL.replace(/\/$/, ""),
    token: env.LOCAL_ASSISTANT_TOKEN,
    profileRoot,
    pollInterval: Math.max(1_000, Number(env.ASSISTANT_POLL_INTERVAL_MS || 2_500)),
    adapterConfig: env.ASSISTANT_ADAPTER_CONFIG || "",
    smokeMode: env.LOCAL_ASSISTANT_SMOKE_MODE === "1"
  };
}

function safeDirectoryName(value) {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

function loadProfiles(file) {
  if (!file) return mergeProfiles(null);
  try {
    return mergeProfiles(JSON.parse(fs.readFileSync(file, "utf8")));
  } catch (error) {
    throw new Error(`读取 ASSISTANT_ADAPTER_CONFIG 失败：${error instanceof Error ? error.message : "未知错误"}`);
  }
}

class Runner {
  constructor(config) {
    this.config = config;
    this.profiles = loadProfiles(config.adapterConfig);
    this.contexts = new Map();
    this.running = true;
  }

  async request(pathname, options = {}) {
    const response = await fetch(`${this.config.controlUrl}${pathname}`, {
      ...options,
      headers: {
        "content-type": "application/json",
        "x-local-assistant-token": this.config.token,
        ...(options.headers || {})
      }
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(json.error || `本地任务服务返回 ${response.status}`);
    }
    return json;
  }

  async heartbeat(state, message, currentTargetId = "") {
    await this.request("/api/assistant/heartbeat", {
      method: "POST",
      body: JSON.stringify({ version, state, message, currentTargetId })
    });
  }

  async sessionFor(account) {
    const existing = this.contexts.get(account.id);
    if (existing) return existing;
    const profileDirectory = path.join(this.config.profileRoot, safeDirectoryName(account.id));
    await fsp.mkdir(profileDirectory, { recursive: true });
    const context = await chromium.launchPersistentContext(profileDirectory, {
      headless: false,
      viewport: { width: 1440, height: 960 }
    });
    const page = context.pages()[0] || (await context.newPage());
    const session = { context, page };
    this.contexts.set(account.id, session);
    return session;
  }

  async saveScreenshot(page, task) {
    const directory = path.join(this.config.profileRoot, "screenshots");
    await fsp.mkdir(directory, { recursive: true });
    const filename = `${safeDirectoryName(task.platform)}-${safeDirectoryName(task.targetId)}-${Date.now()}.png`;
    const destination = path.join(directory, filename);
    await page.screenshot({ path: destination, fullPage: false }).catch(() => undefined);
    return destination;
  }

  async updateTask(task, input) {
    return this.request(`/api/assistant/tasks/${task.jobId}/${task.targetId}`, {
      method: "PATCH",
      body: JSON.stringify(input)
    });
  }

  async openLogin(account) {
    const { page } = await this.sessionFor(account);
    await page.goto(account.publisherUrl, { waitUntil: "domcontentloaded" });
    await page.bringToFront();
  }

  async processLoginRequests() {
    const [{ requests }, { accounts }] = await Promise.all([
      this.request("/api/assistant/login"),
      this.request("/api/assistant/accounts")
    ]);
    const accountsById = new Map(accounts.map((account) => [account.id, account]));
    for (const loginRequest of requests) {
      const account = accountsById.get(loginRequest.accountId);
      if (!account) continue;
      await this.heartbeat("needs_login", `正在打开 ${account.displayName} 的登录窗口`);
      await this.openLogin(account);
      await this.request("/api/assistant/login", {
        method: "POST",
        body: JSON.stringify({ requestId: loginRequest.id })
      });
    }
  }

  async processTask(task) {
    const claim = await this.request(
      `/api/assistant/tasks/${task.jobId}/${task.targetId}/claim`,
      { method: "POST", body: "{}" }
    );
    if (!claim.claimed) return;
    await this.heartbeat("working", `正在处理 ${task.account.displayName} 的发布任务`, task.targetId);
    let page = null;
    try {
      ({ page } = await this.sessionFor(task.account));
      await page.goto(task.account.publisherUrl, { waitUntil: "domcontentloaded" });
      await fillEditor({ page, task, controlUrl: this.config.controlUrl, profiles: this.profiles });
      await page.bringToFront();
      const screenshotPath = await this.saveScreenshot(page, task);
      await this.updateTask(task, {
        status: "waiting_review",
        draftUrl: page.url(),
        screenshotPath,
        errorMessage: ""
      });
      await this.heartbeat("idle", `${task.account.displayName} 已填写完成，等待人工检查`, "");
    } catch (error) {
      const screenshotPath = page ? await this.saveScreenshot(page, task) : "";
      const isLogin = error instanceof LoginRequiredError;
      await this.updateTask(task, {
        status: isLogin ? "login_required" : "failed",
        draftUrl: page ? page.url() : "",
        screenshotPath,
        errorMessage: error instanceof Error ? error.message : "本地助手执行失败"
      });
      await this.heartbeat(
        isLogin ? "needs_login" : "error",
        isLogin ? "平台需要人工登录" : "任务填写失败，已保留浏览器现场",
        ""
      );
    }
  }

  async tick() {
    await this.processLoginRequests();
    const { tasks } = await this.request("/api/assistant/tasks");
    if (!tasks.length) {
      await this.heartbeat("idle", "正在等待新的发布任务");
      return;
    }
    for (const task of tasks) {
      if (!this.running) return;
      await this.processTask(task);
    }
  }

  async run() {
    console.log("[local-assistant] 已启动。关闭此窗口将停止接收新任务，但不会自动发布任何内容。");
    if (this.config.smokeMode) {
      await this.heartbeat("idle", "本地发布助手启动验证通过");
      await new Promise((resolve) => {
        process.once("SIGTERM", resolve);
        process.once("SIGINT", resolve);
      });
      return;
    }
    while (this.running) {
      try {
        await this.tick();
      } catch (error) {
        const message = error instanceof Error ? error.message : "未知错误";
        console.error(`[local-assistant] ${message}`);
        await this.heartbeat("error", message).catch(() => undefined);
      }
      await new Promise((resolve) => setTimeout(resolve, this.config.pollInterval));
    }
  }

  async stop() {
    this.running = false;
    await this.heartbeat("stopped", "本地助手已停止").catch(() => undefined);
    await Promise.all([...this.contexts.values()].map(({ context }) => context.close()));
  }
}

async function main() {
  const runner = new Runner(loadConfig());
  const shutdown = async () => {
    await runner.stop();
    process.exit(0);
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  await runner.run();
}

main().catch((error) => {
  console.error(`[local-assistant] 启动失败：${error instanceof Error ? error.message : "未知错误"}`);
  process.exit(1);
});
