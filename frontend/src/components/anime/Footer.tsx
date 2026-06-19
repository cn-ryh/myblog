"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/contexts/i18n";
import Link from "next/link";
import DarkModeToggle from "./DarkModeToggle";
import { getPublicSettings } from "@/lib/api/settings";

export default function AnimeFooter() {
  const { t } = useI18n();
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    getPublicSettings()
      .then((res) => { if (res.success && res.data) setSettings(res.data); })
      .catch(() => {});
  }, []);

  const socialLinks = [
    { href: settings["github_url"], icon: "🐙", label: "GitHub" },
    { href: settings["twitter_url"], icon: "🐦", label: "Twitter" },
    { href: settings["site_email"] ? `mailto:${settings["site_email"]}` : null, icon: "✉️", label: "Email" },
  ].filter((l) => l.href);

  return (
    <footer className="mt-16">
      <svg className="w-full h-10" viewBox="0 0 1440 48" preserveAspectRatio="none">
        <path d="M0,0 C360,48 720,0 1080,48 L1440,0 L1440,48 L0,48 Z" fill="#fce4ec" />
      </svg>
      <div className="bg-gradient-to-r from-pink-100 via-purple-50 to-teal-50 py-12">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* About */}
            <div>
              <h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                🌸 关于博客
              </h4>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">
                {settings["site_bio"] || "一个分享技术与生活的个人空间。"}
              </p>
              {socialLinks.length > 0 && (
                <div className="flex gap-3">
                  {socialLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href!}
                      target={link.href!.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-gray-600 hover:bg-pink-500 hover:text-white transition-all shadow-sm"
                      title={link.label}
                    >
                      {link.icon}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                🔗 快速链接
              </h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/" className="text-sm text-gray-500 hover:text-pink-500 transition-colors">{t("nav.home")}</Link>
                </li>
                <li>
                  <Link href="/posts" className="text-sm text-gray-500 hover:text-pink-500 transition-colors">{t("nav.posts")}</Link>
                </li>
                <li>
                  <Link href="/archives" className="text-sm text-gray-500 hover:text-pink-500 transition-colors">{t("nav.archives")}</Link>
                </li>
                <li>
                  <Link href="/search" className="text-sm text-gray-500 hover:text-pink-500 transition-colors">搜索</Link>
                </li>
                <li>
                  <Link href="/about" className="text-sm text-gray-500 hover:text-pink-500 transition-colors">关于</Link>
                </li>
                <li>
                  <Link href="/friends" className="text-sm text-gray-500 hover:text-pink-500 transition-colors">友链</Link>
                </li>
              </ul>
            </div>

            {/* Tools */}
            <div>
              <h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                ⚙️ 工具
              </h4>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-500">主题模式</span>
                  <DarkModeToggle />
                </div>
                <Link href="/admin/login" className="text-sm text-gray-500 hover:text-pink-500 transition-colors flex items-center gap-2">
                  🔒 {t("nav.admin")}
                </Link>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="pt-6 border-t border-pink-200 text-center">
            <p className="text-xs text-gray-400">
              &copy; {new Date().getFullYear()} {t("footer.copyright")}
            </p>
            <p className="text-xs text-gray-400 mt-2 flex items-center justify-center gap-2">
              {t("footer.powered")}
              <span className="inline-flex items-center gap-1">
                ❤️ <span className="font-medium text-pink-400">Next.js</span> & <span className="font-medium text-purple-400">Spring Boot</span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
