"use client";

import {
  Check,
  Monitor,
  RefreshCcw,
  ShieldCheck,
  Wifi,
  ExternalLink
} from "lucide-react";
import { useEffect, useState } from "react";

interface AssistantHealth {
  online: boolean;
  runtime: {
    state: "idle" | "working" | "needs_login" | "error" | "stopped";
    message: string;
    lastSeenAt: string;
  } | null;
}

interface AssistantAccount {
  id: string;
  displayName: string;
  publisherUrl: string;
}

export function AssistantConsole() {
  const [health, setHealth] = useState<AssistantHealth | null>(null);
  const [accounts, setAccounts] = useState<AssistantAccount[]>([]);
  const [accountId, setAccountId] = useState("");
  const [checking, setChecking] = useState(false);
  const [openingLogin, setOpeningLogin] = useState(false);
  const [message, setMessage] = useState("正在读取本地助手状态…");

  async function loadHealth() {
    const response = await fetch("/api/assistant/health", { cache: "no-store" });
    const result = (await response.json()) as AssistantHealth;
    setHealth(result);
    setMessage(
      result.online
        ? result.runtime?.message || "本地助手在线"
        : "助手未运行；请双击项目根目录里的“启动筑文矩阵.cmd”"
    );
  }

  useEffect(() => {
    const initialRefresh = window.setTimeout(() => {
      void loadHealth().catch(() => setMessage("无法读取本地助手状态"));
    }, 0);
    void fetch("/api/accounts", { cache: "no-store" })
      .then((response) => response.json())
      .then((result: { accounts?: AssistantAccount[] }) => {
        const available = (result.accounts ?? []).filter(
          (account) => Boolean(account.publisherUrl)
        );
        setAccounts(available);
        setAccountId((current) => current || available[0]?.id || "");
      })
      .catch(() => setMessage("无法读取平台账号"));
    const timer = window.setInterval(() => void loadHealth(), 5_000);
    return () => {
      window.clearTimeout(initialRefresh);
      window.clearInterval(timer);
    };
  }, []);

  async function healthCheck() {
    setChecking(true);
    try {
      await loadHealth();
    } catch {
      setMessage("检查失败：无法连接到网站的本地助手状态接口");
    } finally {
      setChecking(false);
    }
  }

  async function requestLogin() {
    if (!accountId) return;
    setOpeningLogin(true);
    try {
      const response = await fetch("/api/assistant/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "无法创建登录请求");
      setMessage("登录窗口请求已发送；请在本地助手打开的浏览器中完成扫码或验证。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "无法打开登录窗口");
    } finally {
      setOpeningLogin(false);
    }
  }

  return (
    <div className="split-layout">
      <section className="dashboard-stack">
        <article className="card">
          <div className="card-header">
            <div>
              <h2>Windows-运营01</h2>
              <p>本地发布助手 · 独立浏览器会话</p>
            </div>
            <span
              className={`status-badge ${
                health?.online ? "status-connected" : "status-disabled"
              }`}
            >
              {health?.online ? "在线" : "未启动"}
            </span>
          </div>
          <div className="card-body">
            <div className="account-grid">
              <div className="message message-success">
                <Wifi size={16} />
                <strong>任务通道</strong>
                <br />
                {health?.online ? "已连接到本地执行器" : "等待本地执行器连接"}
              </div>
              <div className="message message-success">
                <ShieldCheck size={16} />
                <strong>会话位置</strong>
                <br />
                仅保存在本机
              </div>
              <div className="message message-warning">
                <Monitor size={16} />
                <strong>真实浏览器</strong>
                <br />
                Chromium 独立会话
              </div>
            </div>
          </div>
        </article>

        <article className="card">
          <div className="card-header">
            <div>
              <h2>执行边界</h2>
              <p>第一版助手必须遵守的安全规则</p>
            </div>
          </div>
          <div className="issue-list">
            {[
              "为不同平台账号使用独立的本机浏览器配置",
              "遇到扫码、短信或验证码立即交给用户",
              "填写标题、正文和首张图片后停在发布前页面",
              "不会自动点击最终发布按钮",
              "失败时保留现场并记录错误，不无限重试"
            ].map((item) => (
              <div className="issue-row" key={item}>
                <span className="issue-icon good">
                  <Check size={15} />
                </span>
                <div className="row-copy">
                  <strong>{item}</strong>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <aside className="card sticky-card">
        <div className="card-header">
          <div>
            <h2>助手控制</h2>
            <p>双击启动文件后，网页和助手会自动连接</p>
          </div>
        </div>
        <div className="side-form">
          <div className="message message-success">{message}</div>
          <label className="field">
            <span>需要登录的平台账号</span>
            <select value={accountId} onChange={(event) => setAccountId(event.target.value)}>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.displayName}
                </option>
              ))}
            </select>
          </label>
          <button
            className="button button-primary"
            type="button"
            disabled={!health?.online || !accountId || openingLogin}
            onClick={requestLogin}
          >
            <ExternalLink size={16} />
            {openingLogin ? "正在请求…" : "打开登录窗口"}
          </button>
          <button
            className="button button-secondary"
            type="button"
            disabled={checking}
            onClick={healthCheck}
          >
            <RefreshCcw size={16} />
            {checking ? "检查中…" : "执行健康检查"}
          </button>
          <small style={{ color: "var(--muted)", lineHeight: 1.65 }}>
            以后只需双击项目根目录中的 <code>启动筑文矩阵.cmd</code>。
            首次运行会自动完成安全令牌和专用浏览器配置；登录会话和截图只保存在运营电脑。
          </small>
        </div>
      </aside>
    </div>
  );
}
