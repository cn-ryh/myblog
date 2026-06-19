"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "@/contexts/i18n";
import { useAuth } from "@/contexts/auth";
import { getPublicSettings } from "@/lib/api/settings";
import { getTags } from "@/lib/api/tags";

export default function AnimeHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, locale, setLocale } = useI18n();
  const { user, isAuthenticated, logout } = useAuth();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [popularTags, setPopularTags] = useState<string[]>([]);

  useEffect(() => {
    getPublicSettings()
      .then((res) => { if (res.success && res.data) setSettings(res.data); })
      .catch(() => {});
    getTags()
      .then((res) => {
        if (res.success && res.data) {
          setPopularTags(res.data.slice(0, 6).map((t: { name: string }) => t.name));
        }
      })
      .catch(() => {});
  }, []);

  const isActive = (path: string) => pathname === path;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <header>
      {/* Gradient Banner */}
      <div className="relative bg-gradient-to-r from-pink-400 via-purple-400 to-teal-300 pb-8 overflow-hidden">
        {/* Animated Background Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-4 left-10 w-2 h-2 bg-white/30 rounded-full animate-pulse" />
          <div className="absolute top-12 right-20 w-3 h-3 bg-white/20 rounded-full animate-bounce" style={{ animationDelay: "0.5s" }} />
          <div className="absolute bottom-8 left-1/4 w-2 h-2 bg-white/25 rounded-full animate-pulse" style={{ animationDelay: "1s" }} />
          <div className="absolute top-6 right-1/3 w-2.5 h-2.5 bg-white/20 rounded-full animate-bounce" style={{ animationDelay: "0.8s" }} />
        </div>

        <div className="max-w-5xl mx-auto px-4 pt-6 pb-4 relative z-10">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-3xl font-bold text-white drop-shadow-sm hover:scale-105 transition-transform duration-200">
              {settings["site_title"] || "🌸 Blog"}
            </Link>
            <div className="flex items-center gap-2">
              {/* Search Button */}
              <button
                onClick={() => setSearchOpen(true)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-all duration-200"
                title={t("nav.search") || "搜索"}
              >
                🔍
              </button>

              {/* Language Switch */}
              <button
                onClick={() => setLocale(locale === "zh-CN" ? "en" : "zh-CN")}
                className="px-3 py-1.5 text-xs rounded-full bg-white/20 text-white hover:bg-white/30 transition-all duration-200 hover:scale-105"
                title={t("nav.language")}
              >
                {locale === "zh-CN" ? "EN" : "中"}
              </button>

            </div>
          </div>
        </div>

        {/* Wave Divider */}
        <svg className="absolute bottom-0 left-0 w-full h-8" viewBox="0 0 1440 48" preserveAspectRatio="none">
          <path d="M0,48 C360,0 720,48 1080,0 L1440,48 L1440,48 L0,48 Z" fill="var(--color-bg)" />
        </svg>
      </div>

      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-20 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-2xl mx-4 animate-in slide-in-from-top-4 duration-300">
            <form onSubmit={handleSearch} className="flex gap-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("nav.searchPlaceholder") || "输入关键词搜索文章..."}
                className="flex-1 px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-pink-400 focus:outline-none transition-colors text-gray-700"
                autoFocus
              />
              <button
                type="button"
                onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                className="px-4 py-3 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
              >
                ✕
              </button>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-pink-400 to-purple-400 text-white font-medium hover:from-pink-500 hover:to-purple-500 transition-all hover:scale-105"
              >
                搜索
              </button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-xs text-gray-400">热门搜索：</span>
              {(popularTags.length > 0 ? popularTags : ["技术", "生活"]).map((tag) => (
                <button
                  key={tag}
                  onClick={() => { setSearchQuery(tag); }}
                  className="px-3 py-1 text-xs rounded-full bg-pink-50 text-pink-600 hover:bg-pink-100 transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="max-w-5xl mx-auto px-4 -mt-2 relative z-10">
        <div className="flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm px-2 py-1.5 border border-pink-100">
          <Link
            href="/"
            className={`px-4 py-2 text-sm rounded-xl transition-all duration-200 ${
              isActive("/") ? "bg-pink-100 text-pink-600 font-medium" : "text-gray-600 hover:text-pink-500 hover:bg-pink-50"
            }`}
          >
            🏠 {t("nav.home")}
          </Link>
          <Link
            href="/posts"
            className={`px-4 py-2 text-sm rounded-xl transition-all duration-200 ${
              isActive("/posts") ? "bg-pink-100 text-pink-600 font-medium" : "text-gray-600 hover:text-pink-500 hover:bg-pink-50"
            }`}
          >
            📝 {t("nav.posts")}
          </Link>
          <Link
            href="/archives"
            className={`px-4 py-2 text-sm rounded-xl transition-all duration-200 ${
              isActive("/archives") ? "bg-pink-100 text-pink-600 font-medium" : "text-gray-600 hover:text-pink-500 hover:bg-pink-50"
            }`}
          >
            📦 {t("nav.archives")}
          </Link>
          <Link
            href="/about"
            className={`px-4 py-2 text-sm rounded-xl transition-all duration-200 ${
              isActive("/about") ? "bg-pink-100 text-pink-600 font-medium" : "text-gray-600 hover:text-pink-500 hover:bg-pink-50"
            }`}
          >
            👤 关于
          </Link>
          <Link
            href="/friends"
            className={`px-4 py-2 text-sm rounded-xl transition-all duration-200 ${
              isActive("/friends") ? "bg-pink-100 text-pink-600 font-medium" : "text-gray-600 hover:text-pink-500 hover:bg-pink-50"
            }`}
          >
            🤝 友链
          </Link>
          <div className="flex-1" />
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-xl hover:bg-pink-50 transition-all"
              >
                {user.avatar ? (
                  <img src={user.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-pink-200 flex items-center justify-center text-xs font-bold text-pink-500">
                    {(user.displayName || user.username).charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="text-gray-600 max-w-[80px] truncate">{user.displayName}</span>
              </button>
              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-pink-100 py-1 z-20">
                    <Link
                      href="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-600 hover:bg-pink-50 transition-all"
                    >
                      👤 个人中心
                    </Link>
                    <Link
                      href="/profile/likes"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-600 hover:bg-pink-50 transition-all"
                    >
                      ❤️ 我的点赞
                    </Link>
                    <Link
                      href="/profile/favorites"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-600 hover:bg-pink-50 transition-all"
                    >
                      ⭐ 我的收藏
                    </Link>
                    <Link
                      href="/profile/comments"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-600 hover:bg-pink-50 transition-all"
                    >
                      💬 我的评论
                    </Link>
                    {user.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-gray-600 hover:bg-pink-50 transition-all border-t border-pink-100"
                      >
                        🔒 后台管理
                      </Link>
                    )}
                    <hr className="my-1 border-pink-100" />
                    <button
                      onClick={() => { logout(); setUserMenuOpen(false); router.push("/"); }}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-all"
                    >
                      🚪 退出登录
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <Link
                href="/login"
                className="px-3 py-1.5 text-sm text-pink-500 hover:bg-pink-50 rounded-xl transition-all"
              >
                🔑 登录
              </Link>
              <Link
                href="/register"
                className="px-3 py-1.5 text-sm bg-pink-500 text-white hover:bg-pink-600 rounded-xl transition-all"
              >
                ✨ 注册
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}