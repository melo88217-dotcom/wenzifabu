"use client";

import {
  CircleCheck,
  Link2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X
} from "lucide-react";
import { useState } from "react";
import type { PlatformAccount, PlatformId } from "@/lib/domain/types";
import { platforms, platformMap } from "@/lib/domain/platforms";
import {
  formatDate,
  PlatformBadge
} from "@/components/ui";

export function AccountManager({
  initialAccounts
}: {
  initialAccounts: PlatformAccount[];
}) {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [showForm, setShowForm] = useState(false);
  const [platform, setPlatform] = useState<PlatformId>("toutiao");
  const [displayName, setDisplayName] = useState("");
  const [subjectName, setSubjectName] = useState(
    "长春筑家装饰设计有限公司"
  );
  const [note, setNote] = useState("");
  const [publicUrl, setPublicUrl] = useState("");
  const [publisherUrl, setPublisherUrl] = useState(
    platformMap[platform].defaultPublisherUrl
  );
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");
  const [editingAccountId, setEditingAccountId] = useState("");
  const [editingPublicUrl, setEditingPublicUrl] = useState("");
  const [editingPublisherUrl, setEditingPublisherUrl] = useState("");

  function publisherUrlFor(account: PlatformAccount): string {
    return account.publisherUrl || platformMap[account.platform].defaultPublisherUrl;
  }

  function startEditingLinks(account: PlatformAccount) {
    setEditingAccountId(account.id);
    setEditingPublicUrl(account.publicUrl);
    setEditingPublisherUrl(publisherUrlFor(account));
  }

  async function saveLinks(account: PlatformAccount) {
    setBusyId(account.id);
    setMessage("");
    const response = await fetch(`/api/accounts/${account.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        publicUrl: editingPublicUrl,
        publisherUrl: editingPublisherUrl
      })
    });
    const result = await response.json();
    if (!response.ok) {
      setMessage(result.issues?.[0]?.message || result.error || "保存链接失败");
    } else {
      setAccounts((current) =>
        current.map((item) =>
          item.id === account.id ? result.account : item
        )
      );
      setEditingAccountId("");
      setMessage("链接已保存；登录仍在新打开的平台页面中完成。");
    }
    setBusyId("");
  }

  async function deleteAccount(account: PlatformAccount) {
    const confirmed = window.confirm(
      `确定删除“${account.displayName}”吗？此操作不能恢复。`
    );
    if (!confirmed) return;

    setBusyId(account.id);
    setMessage("");
    const response = await fetch(`/api/accounts/${account.id}`, {
      method: "DELETE"
    });
    const result = await response.json();
    if (!response.ok) {
      setMessage(result.error || "删除账号失败");
    } else {
      setAccounts((current) => current.filter((item) => item.id !== account.id));
      if (editingAccountId === account.id) setEditingAccountId("");
      setMessage(`已删除账号“${account.displayName}”。`);
    }
    setBusyId("");
  }

  async function createAccount() {
    setMessage("");
    const response = await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platform,
        displayName,
        subjectName,
        note,
        publicUrl,
        publisherUrl
      })
    });
    const result = await response.json();
    if (!response.ok) {
      setMessage(result.issues?.[0]?.message || result.error || "登记失败");
      return;
    }
    setAccounts((current) => [result.account, ...current]);
    setDisplayName("");
    setNote("");
    setPublicUrl("");
    setPublisherUrl(platformMap[platform].defaultPublisherUrl);
    setShowForm(false);
    setMessage("账号登记完成，请在本地发布助手中完成登录");
  }

  async function updateStatus(
    account: PlatformAccount,
    status: PlatformAccount["status"]
  ) {
    setBusyId(account.id);
    setMessage("");
    const response = await fetch(`/api/accounts/${account.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        permissions:
          status === "connected" ? ["article:create", "draft:write"] : undefined
      })
    });
    const result = await response.json();
    if (response.ok) {
      setAccounts((current) =>
        current.map((item) =>
          item.id === account.id ? result.account : item
        )
      );
      setMessage(
        status === "connected"
          ? "已标记为可创建任务；实际填写时会在本机专用浏览器中验证登录状态。"
          : "账号已停用，历史任务仍会保留"
      );
    } else {
      setMessage(result.error || "状态更新失败");
    }
    setBusyId("");
  }

  return (
    <>
      {message ? (
        <div className="message message-success" role="status">
          {message}
        </div>
      ) : null}

      {showForm ? (
        <article className="card" style={{ margin: "14px 0 18px" }}>
          <div className="card-header">
            <div>
              <h2>登记平台账号</h2>
              <p>这里只记录账号名称和主体，不填写密码</p>
            </div>
            <button
              className="icon-button"
              type="button"
              aria-label="关闭表单"
              onClick={() => setShowForm(false)}
            >
              <X size={17} />
            </button>
          </div>
          <div className="card-body form-grid">
            <label className="field">
              <span>平台</span>
              <select
                value={platform}
                onChange={(event) => {
                  const nextPlatform = event.target.value as PlatformId;
                  setPlatform(nextPlatform);
                  setPublisherUrl(platformMap[nextPlatform].defaultPublisherUrl);
                }}
              >
                {platforms.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>账号显示名称</span>
              <input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="例如：长春筑家装饰"
              />
            </label>
            <label className="field">
              <span>账号主体</span>
              <input
                value={subjectName}
                onChange={(event) => setSubjectName(event.target.value)}
              />
            </label>
            <label className="field">
              <span>备注</span>
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="运营负责人、用途等"
              />
            </label>
            <label className="field">
              <span>{"\u8d26\u53f7\u4e3b\u9875 / \u5b98\u7f51\u5730\u5740"}</span>
              <input
                type="url"
                value={publicUrl}
                onChange={(event) => setPublicUrl(event.target.value)}
                placeholder="https://..."
              />
            </label>
            <label className="field">
              <span>{"\u767b\u5f55 / \u53d1\u5e03\u540e\u53f0\u5730\u5740"}</span>
              <input
                type="url"
                value={publisherUrl}
                onChange={(event) => setPublisherUrl(event.target.value)}
                placeholder={
                  platform === "website"
                    ? "https://your-site.com/admin"
                    : "https://..."
                }
              />
            </label>
            <div className="field-full inline-actions">
              <button
                className="button button-primary"
                type="button"
                onClick={createAccount}
              >
                <Plus size={16} />
                保存并去本地登录
              </button>
              <span className="save-line">
                <ShieldCheck size={14} />
                登录 Cookie 只允许保存在用户电脑
              </span>
            </div>
          </div>
        </article>
      ) : (
        <div className="inline-actions" style={{ margin: "0 0 18px" }}>
          <button
            className="button button-primary"
            type="button"
            onClick={() => setShowForm(true)}
          >
            <Plus size={16} />
            登记账号
          </button>
        </div>
      )}

      <section className="account-grid">
        {accounts.map((account) => (
          <article className="card account-card" key={account.id}>
            <div className="account-card-head">
              <PlatformBadge platform={account.platform} />
              <span className={`status-badge status-${account.status}`}>
                {account.status === "connected"
                  ? "\u5df2\u786e\u8ba4\u672c\u673a\u767b\u5f55"
                  : account.status === "disabled"
                    ? "\u5df2\u505c\u7528"
                    : "\u8bf7\u767b\u5f55\u5e76\u786e\u8ba4"}
              </span>
            </div>
            <h3>{account.displayName}</h3>
            <p>{account.note || platformMap[account.platform].description}</p>
            <div className="inline-actions" style={{ marginBottom: 14 }}>
              {publisherUrlFor(account) ? (
                <a
                  className="button button-secondary button-small"
                  href={publisherUrlFor(account)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Link2 size={13} />
                  {"\u6253\u5f00\u53d1\u5e03\u540e\u53f0"}
                </a>
              ) : (
                <span className="save-line">
                  {"\u8bf7\u8865\u5145 CMS \u767b\u5f55 / \u53d1\u5e03\u5730\u5740"}
                </span>
              )}
              {account.publicUrl ? (
                <a
                  className="button button-ghost button-small"
                  href={account.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {"\u67e5\u770b\u8d26\u53f7\u4e3b\u9875"}
                </a>
              ) : null}
              <button
                className="button button-ghost button-small"
                type="button"
                onClick={() => startEditingLinks(account)}
              >
                {"编辑链接"}
              </button>
              <button
                className="button button-danger button-small"
                type="button"
                disabled={busyId === account.id}
                onClick={() => deleteAccount(account)}
              >
                <Trash2 size={13} />
                {"删除账号"}
              </button>
            </div>
            {editingAccountId === account.id ? (
              <div className="form-grid" style={{ marginBottom: 14 }}>
                <label className="field">
                  <span>{"账号主页 / 官网地址"}</span>
                  <input
                    type="url"
                    value={editingPublicUrl}
                    onChange={(event) => setEditingPublicUrl(event.target.value)}
                    placeholder="https://..."
                  />
                </label>
                <label className="field">
                  <span>{"登录 / 发布后台地址"}</span>
                  <input
                    type="url"
                    value={editingPublisherUrl}
                    onChange={(event) =>
                      setEditingPublisherUrl(event.target.value)
                    }
                    placeholder="https://..."
                  />
                </label>
                <div className="field-full inline-actions">
                  <button
                    className="button button-primary button-small"
                    type="button"
                    disabled={busyId === account.id}
                    onClick={() => saveLinks(account)}
                  >
                    {"保存链接"}
                  </button>
                  <button
                    className="button button-ghost button-small"
                    type="button"
                    onClick={() => setEditingAccountId("")}
                  >
                    {"取消"}
                  </button>
                </div>
              </div>
            ) : null}
            <div className="account-meta">
              <div>
                <span>账号主体</span>
                <b>{account.subjectName}</b>
              </div>
              <div>
                <span>最近检测</span>
                <b>{formatDate(account.lastCheckedAt)}</b>
              </div>
              <div>
                <span>权限</span>
                <b>
                  {account.permissions.length > 0
                    ? `${account.permissions.length} 项正常`
                    : "待检测"}
                </b>
              </div>
            </div>
            <div className="inline-actions">
              {account.status === "connected" ? (
                <>
                  <button
                    className="button button-secondary button-small"
                    type="button"
                    disabled={busyId === account.id}
                    onClick={() =>
                      window.open(
                        publisherUrlFor(account),
                        "_blank",
                        "noopener,noreferrer"
                      )
                    }
                  >
                    <CircleCheck size={13} />
                    打开发布后台
                  </button>
                  <button
                    className="button button-ghost button-small"
                    type="button"
                    onClick={() => updateStatus(account, "disabled")}
                  >
                    停用
                  </button>
                </>
              ) : (
                <>
                <button
                  className="button button-secondary button-small"
                  type="button"
                  disabled={busyId === account.id}
                    onClick={() =>
                      window.open(
                        publisherUrlFor(account),
                        "_blank",
                        "noopener,noreferrer"
                      )
                    }
                >
                  <RefreshCw size={13} />
                  {account.status === "expired" ? "打开发布后台" : "重新启用"}
                </button>
                {account.status === "expired" ? (
                  <button
                    className="button button-primary button-small"
                    type="button"
                    disabled={busyId === account.id}
                    onClick={() => updateStatus(account, "connected")}
                  >
                    {"我已完成本机登录"}
                  </button>
                ) : null}
                </>
              )}
              <button
                className="button button-ghost button-small"
                type="button"
                title="登录会话仅保存于本地发布助手的专用浏览器目录"
              >
                <Link2 size={13} />
                会话在本机
              </button>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
