"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/contexts/i18n";
import { getCategories } from "@/lib/api/categories";
import { getPublicSettings } from "@/lib/api/settings";
import { useTheme } from "@/contexts/theme";
import type { CategoryResponse, SiteSettings } from "@/types";

export default function MagazineHeader() {
  const pathname = usePathname();
  const { t, locale, setLocale } = useI18n();
  const { availableThemes, currentThemeId, setTheme } = useTheme();
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({});

  useEffect(() => {
    Promise.all([getCategories(), getPublicSettings()])
      .then(([catRes, setRes]) => {
        if (catRes.success && catRes.data) setCategories(catRes.data);
        if (setRes.success && setRes.data) setSettings(setRes.data);
      })
      .catch(() => {});
  }, []);

  return (
    <header className="bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-900 text-white">
      {/* Top bar */}
      <div className="max-w-[var(--max-width)] mx-auto px-4">
        <div className="flex items-center justify-between h-12 border-b border-white/10">
          <div className="flex items-center gap-4 text-xs text-purple-200">
            <span>{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</span>
          </div>
          <div className="flex items-center gap-3">
            {availableThemes.length > 1 && (
              <select
                value={currentThemeId}
                onChange={(e) => setTheme(e.target.value)}
                className="text-xs bg-white/10 text-white border border-white/20 rounded px-2 py-1"
              >
                {availableThemes.map((th) => (
                  <option key={th.id} value={th.id}>
                    {th.name}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={() => setLocale(locale === "zh-CN" ? "en" : "zh-CN")}
              className="text-xs bg-white/10 text-white border border-white/20 rounded px-2 py-1 hover:bg-white/20 transition-colors"
            >
              {locale === "zh-CN" ? "EN" : "中"}
            </button>
          </div>
        </div>

        {/* Logo + Nav */}
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            {settings["site_title"] || "Blog"}
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            <Link href="/" className="px-4 py-2 text-sm font-medium rounded-full hover:bg-white/10 transition-colors">
              🏠 {t("nav.home")}
            </Link>
            {categories.slice(0, 5).map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="px-4 py-2 text-sm font-medium rounded-full hover:bg-white/10 transition-colors"
              >
                {cat.name}
              </Link>
            ))}
            <Link href="/archives" className="px-4 py-2 text-sm font-medium rounded-full hover:bg-white/10 transition-colors">
              📦 {t("nav.archives")}
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
