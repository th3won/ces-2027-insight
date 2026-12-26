"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Bookmark,
  Bot,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Flag,
  Globe,
  LayoutDashboard,
  Lightbulb,
  Map,
  Menu,
  Moon,
  Radar,
  Search,
  Server,
  Sun,
  WifiOff,
  X,
} from "lucide-react";
import { NAV_ITEMS, t } from "@/lib/i18n";
import { useWorkspaceStore } from "@/store/workspace";
import { GlobalSearchModal } from "@/components/layout/GlobalSearchModal";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "01": LayoutDashboard,
  "02": Radar,
  "03": Building2,
  "04": Award,
  "05": Flag,
  "06": Server,
  "07": Calendar,
  "08": Map,
  "09": Lightbulb,
  "10": Bot,
  "11": Bookmark,
  "12": Database,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    locale,
    setLocale,
    theme,
    toggleTheme,
    timezone,
    setTimezone,
    sidebarCollapsed,
    toggleSidebar,
    bookmarks,
  } = useWorkspaceStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setHydrated(true);
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const currentNav = NAV_ITEMS.find((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  );

  const mobileQuickLinks = [
    { href: "/", labelKo: "홈", labelEn: "Home", Icon: LayoutDashboard },
    { href: "/timeline", labelKo: "일정", labelEn: "Schedule", Icon: Calendar },
    { href: "/expo-navigator", labelKo: "전시장", labelEn: "Expo", Icon: Map },
    { href: "/assistant", labelKo: "AI", labelEn: "AI", Icon: Bot },
    { href: "/workspace", labelKo: "메모", labelEn: "Notes", Icon: Bookmark },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside
        className={`no-print hidden lg:flex lg:flex-col shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-all duration-200 ${
          sidebarCollapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-[var(--border-subtle)] px-3.5">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 via-cyan-500 to-violet-600 font-mono text-xs font-bold text-white shadow-sm">
              C27
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-bold tracking-tight">
                  CES 2027 <span className="text-cyan-500">INSIGHT</span>
                </div>
                <div className="truncate text-[10px] font-medium text-slate-500">
                  Next Starts Here · 60th
                </div>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.code] ?? LayoutDashboard;
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.code}
                href={item.href}
                title={`${item.code}. ${locale === "ko" ? item.labelKo : item.labelEn}`}
                className={`group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-blue-600/15 text-blue-600 dark:bg-blue-500/20 dark:text-cyan-300 border border-blue-500/30"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#131E35] dark:hover:text-slate-100 border border-transparent"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-cyan-500 dark:text-cyan-300" : "text-slate-400"}`} />
                {!sidebarCollapsed && (
                  <>
                    <span className="font-mono text-[10px] opacity-60">{item.code}</span>
                    <span className="truncate flex-1">
                      {locale === "ko" ? item.shortKo : item.shortEn}
                    </span>
                    {item.code === "11" && hydrated && bookmarks.length > 0 && (
                      <span className="rounded-full bg-blue-500/20 px-1.5 py-0.5 font-mono text-[10px] text-blue-500 dark:text-cyan-300">
                        {bookmarks.length}
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="border-t border-[var(--border-subtle)] p-3 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="font-medium text-slate-700 dark:text-slate-300">
              Local-First &amp; Offline PWA
            </div>
            <p className="mt-0.5 leading-relaxed">
              KOTRA(84p)·삼정KPMG(71s)·Deloitte(53p)·삼일PwC(48p)·공식 ces.tech (2026-12-25) 교차검증 기반. 원문 미확인 항목은 임의 생성하지 않습니다.
            </p>
          </div>
        )}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="모바일 메뉴"
        >
          <div className="fixed inset-0 bg-slate-950/70" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 flex w-72 flex-col bg-[var(--bg-surface)] border-r border-[var(--border-subtle)]">
            <div className="flex h-14 items-center justify-between border-b border-[var(--border-subtle)] px-4">
              <span className="text-sm font-bold">
                CES 2027 <span className="text-cyan-500">INSIGHT</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close mobile menu"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = ICON_MAP[item.code] ?? LayoutDashboard;
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.code}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-blue-500/20 text-blue-600 dark:text-cyan-300"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="font-mono text-xs opacity-60">{item.code}</span>
                    <span>{locale === "ko" ? item.shortKo : item.shortEn}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 sm:px-5 backdrop-blur-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline font-mono text-[11px] font-semibold text-cyan-500">
                  {currentNav?.code ?? "01"}
                </span>
                <h1 className="truncate text-sm font-semibold sm:text-base">
                  {currentNav
                    ? locale === "ko"
                      ? currentNav.labelKo
                      : currentNav.labelEn
                    : "CES 2027 INSIGHT"}
                </h1>
                {hydrated && !isOnline && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-500 whitespace-nowrap"
                    data-testid="offline-badge"
                  >
                    <WifiOff className="h-3 w-3" />
                    오프라인 현장 모드
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              data-testid="global-search-trigger"
              className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-slate-500 transition hover:border-blue-500/50 dark:text-slate-400 sm:w-56 md:w-64"
            >
              <Search className="h-3.5 w-3.5 text-blue-500 shrink-0" />
              <span className="hidden sm:inline truncate flex-1 text-left">
                {t(locale, "기업·제품·부스·기술 통합 검색...", "Search companies, booths, tech...")}
              </span>
              <kbd className="hidden md:inline rounded border border-[var(--border-strong)] px-1 font-mono text-[10px]">
                ⌘K
              </kbd>
            </button>

            {/* Timezone Toggle */}
            <button
              type="button"
              onClick={() =>
                setTimezone(
                  timezone === "Asia/Seoul" ? "America/Los_Angeles" : "Asia/Seoul"
                )
              }
              title="Toggle IANA Timezone (KST / PST)"
              aria-label="Toggle timezone"
              className="hidden md:inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1.5 font-mono text-[11px] text-slate-600 hover:border-cyan-500/50 dark:text-slate-300"
            >
              <Clock className="h-3.5 w-3.5 text-cyan-500" />
              <span>{timezone === "Asia/Seoul" ? "KST" : "PST"}</span>
            </button>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLocale(locale === "ko" ? "en" : "ko")}
              aria-label="Toggle language"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1.5 font-mono text-[11px] text-slate-600 hover:border-blue-500/50 dark:text-slate-300"
            >
              <Globe className="h-3.5 w-3.5 text-blue-500" />
              <span>{locale.toUpperCase()}</span>
            </button>

            {/* Dark/Light Mode Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-slate-600 hover:border-violet-500/50 dark:text-slate-300"
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 p-3 pb-20 sm:p-5 sm:pb-20 lg:p-6 lg:pb-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Quick-Nav Bar (Field Ready) */}
      <nav
        aria-label="Mobile quick navigation"
        data-testid="mobile-bottom-nav"
        className="no-print fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-1 py-1.5 lg:hidden"
      >
        {mobileQuickLinks.map(({ href, labelKo, labelEn, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-medium transition ${
                active
                  ? "text-cyan-500 bg-cyan-500/10"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{locale === "ko" ? labelKo : labelEn}</span>
            </Link>
          );
        })}
      </nav>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
