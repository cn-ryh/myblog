"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/contexts/i18n";
import { useTheme } from "@/contexts/theme";
import { getPublicSettings } from "@/lib/api/settings";
import type { SiteSettings } from "@/types";

export default function Header() {
  const pathname = usePathname();
  const { t, locale, setLocale } = useI18n();
  const { availableThemes, currentThemeId, setTheme } = useTheme();
  const [settings, setSettings] = useState<SiteSettings>({});
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    getPublicSettings()
      .then((res) => { if (res.success && res.data) setSettings(res.data); })
      .catch(() => {});
  }, []);

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-[var(--color-bg-card)] border-b border-[var(--color-border)]">
      <div className="max-w-[var(--max-width)] mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-[var(--color-text)]">
          {settings["site_title"] || "Blog"}
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/" className={`text-sm font-medium transition-colors ${isActive("/") ? "text-[var(--color-primary)]" : "text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"}`}>
            {t("nav.home")}
          </Link>
          <Link href="/posts" className={`text-sm font-medium transition-colors ${isActive("/posts") ? "text-[var(--color-primary)]" : "text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"}`}>
            {t("nav.posts")}
          </Link>
          <Link href="/archives" className={`text-sm font-medium transition-colors ${isActive("/archives") ? "text-[var(--color-primary)]" : "text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"}`}>
            {t("nav.archives")}
          </Link>
          <Link href="/admin/login" className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
            🔒 {t("nav.admin")}
          </Link>

          {/* Language Switch */}
          <button
            onClick={() => setLocale(locale === "zh-CN" ? "en" : "zh-CN")}
            className="text-xs px-2 py-1 rounded border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
          >
            {locale === "zh-CN" ? "EN" : "中"}
          </button>

          {/* Theme Switch */}
          {availableThemes.length > 1 && (
            <select
              value={currentThemeId}
              onChange={(e) => setTheme(e.target.value)}
              className="text-xs border border-[var(--color-border)] rounded px-2 py-1 bg-transparent text-[var(--color-text-secondary)]"
            >
              {availableThemes.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          )}
        </nav>

        <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <rect y="3" width="20" height="2" /><rect y="9" width="20" height="2" /><rect y="15" width="20" height="2" />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
          <div className="flex flex-col gap-3">
            <Link href="/" onClick={() => setMenuOpen(false)} className="text-sm">{t("nav.home")}</Link>
            <Link href="/posts" onClick={() => setMenuOpen(false)} className="text-sm">{t("nav.posts")}</Link>
            <Link href="/archives" onClick={() => setMenuOpen(false)} className="text-sm">{t("nav.archives")}</Link>
          </div>
        </div>
      )}
    </header>
  );
}
