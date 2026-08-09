"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Menu,
  MonitorCog,
  Network,
  PenLine,
  Search,
  Send,
  Settings,
  UserRoundCog,
  X
} from "lucide-react";
import { Fragment, useMemo, useState } from "react";

const navigation = [
  { href: "/", label: "工作台", icon: LayoutDashboard },
  { href: "/articles", label: "文章中心", icon: FileText },
  { href: "/articles/new", label: "图文编辑", icon: PenLine },
  { href: "/distribution", label: "分发中心", icon: Send },
  { href: "/tasks", label: "任务进度", icon: Network },
  { href: "/accounts", label: "平台账号", icon: UserRoundCog },
  { href: "/assistant", label: "本地发布助手", icon: MonitorCog },
  { href: "/settings", label: "系统设置", icon: Settings }
];

const navigationSections = [
  { label: "内容运营", items: navigation.slice(0, 6) },
  { label: "系统", items: navigation.slice(6) }
];

const pageNames: Record<string, [string, string]> = {
  "/": ["今日运营", "工作台"],
  "/articles": ["内容管理", "文章中心"],
  "/articles/new": ["内容管理", "图文编辑"],
  "/accounts": ["连接管理", "平台账号"],
  "/distribution": ["分发中心", "创建分发任务"],
  "/tasks": ["分发中心", "任务进度"],
  "/assistant": ["执行端", "本地发布助手"],
  "/settings": ["企业配置", "系统设置"]
};

function getPageMeta(pathname: string): [string, string] {
  if (pathname.startsWith("/articles/") && pathname !== "/articles/new") {
    return ["内容管理", "编辑文章"];
  }
  return pageNames[pathname] ?? ["润美居空间设计", "工作台"];
}

export function AppShell({
  children,
  pendingTaskCount
}: {
  children: React.ReactNode;
  pendingTaskCount: number;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [group, page] = useMemo(() => getPageMeta(pathname), [pathname]);

  return (
    <div className="app-shell">
      <button
        className="mobile-menu-button"
        type="button"
        aria-label="打开导航"
        onClick={() => setMenuOpen(true)}
      >
        <Menu size={20} />
      </button>
      {menuOpen ? (
        <button
          className="mobile-backdrop"
          type="button"
          aria-label="关闭导航"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}
      <aside className={`sidebar ${menuOpen ? "is-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Network size={22} />
          </div>
          <div className="brand-copy">
            <strong>润美居空间设计</strong>
            <span>家装内容分发中心</span>
          </div>
          <button
            className="mobile-close"
            type="button"
            aria-label="关闭导航"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="nav" aria-label="主导航">
          {navigationSections.map((section) => (
            <Fragment key={section.label}>
              <div className="nav-label">{section.label}</div>
              {section.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    className={`nav-item ${active ? "active" : ""}`}
                    href={item.href}
                    key={item.href}
                    onClick={() => setMenuOpen(false)}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    <span>{item.label}</span>
                    {item.href === "/tasks" && pendingTaskCount > 0 ? (
                      <b className="nav-badge">{pendingTaskCount}</b>
                    ) : null}
                  </Link>
                );
              })}
            </Fragment>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="assistant-mini">
            <div className="assistant-line">
              <i className="online-dot" />
              <span>本地发布助手</span>
            </div>
            <div className="assistant-meta">在“本地发布助手”查看连接状态</div>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="breadcrumb">
            <span>{group}</span>
            <ChevronRight size={14} />
            <strong>{page}</strong>
          </div>
          <div className="top-actions">
            <label className="search-box">
              <Search size={17} />
              <input
                aria-label="全局搜索"
                placeholder="搜索文章、任务或账号"
              />
            </label>
            <button className="icon-button" type="button" aria-label="系统通知">
              <Bell size={18} />
              <i />
            </button>
            <div className="avatar" title="韩经理">
              韩
            </div>
          </div>
        </header>
        <main className="page">{children}</main>
      </div>
    </div>
  );
}
