"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/contexts/i18n";
import { getPosts } from "@/lib/api/posts";
import { getCategories } from "@/lib/api/categories";
import { getTags } from "@/lib/api/tags";
import { getPublicSettings } from "@/lib/api/settings";
import type { SiteSettings } from "@/types";

export default function ProfileCard() {
  const { t } = useI18n();
  const [settings, setSettings] = useState<SiteSettings>({});
  const [stats, setStats] = useState({ posts: 0, categories: 0, tags: 0 });

  useEffect(() => {
    Promise.all([
      getPosts(0, 1),
      getCategories(),
      getTags(),
      getPublicSettings(),
    ])
      .then(([postRes, catRes, tagRes, setRes]) => {
        if (postRes.success && postRes.data) setStats((s) => ({ ...s, posts: postRes.data?.total ?? 0 }));
        if (catRes.success) setStats((s) => ({ ...s, categories: catRes.data?.length ?? 0 }));
        if (tagRes.success) setStats((s) => ({ ...s, tags: tagRes.data?.length ?? 0 }));
        if (setRes.success && setRes.data) setSettings(setRes.data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-pink-100 p-6 text-center shadow-sm hover:shadow-md transition-shadow duration-300">
      {/* Avatar */}
      <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-pink-300 via-purple-300 to-teal-300 mx-auto mb-3 flex items-center justify-center text-white text-3xl shadow-lg">
        🌸
        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-2 border-white" />
      </div>

      <h3 className="font-bold text-gray-700 text-base">{settings["site_author"] || "Blog"}</h3>
      {settings["site_bio"] && (
        <p className="text-xs text-gray-400 mt-1">{settings["site_bio"]}</p>
      )}

      <div className="flex justify-center gap-3 mt-4 text-sm">
        {settings["github_url"] && (
          <a href={settings["github_url"]} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-pink-50 flex items-center justify-center text-gray-500 hover:bg-pink-400 hover:text-white transition-all hover:scale-110" title="GitHub">
            🐙
          </a>
        )}
        {settings["twitter_url"] && (
          <a href={settings["twitter_url"]} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-pink-50 flex items-center justify-center text-gray-500 hover:bg-pink-400 hover:text-white transition-all hover:scale-110" title="Twitter">
            🐦
          </a>
        )}
        {settings["site_email"] && (
          <a href={`mailto:${settings["site_email"]}`} className="w-8 h-8 rounded-full bg-pink-50 flex items-center justify-center text-gray-500 hover:bg-pink-400 hover:text-white transition-all hover:scale-110" title="Email">
            ✉️
          </a>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-pink-100">
        <div className="flex justify-around text-xs text-gray-400">
          <div className="group cursor-pointer">
            <div className="font-bold text-pink-500 text-sm group-hover:scale-110 transition-transform">{stats.posts}</div>
            <div className="group-hover:text-pink-400 transition-colors">{t("nav.posts")}</div>
          </div>
          <div className="group cursor-pointer">
            <div className="font-bold text-purple-500 text-sm group-hover:scale-110 transition-transform">{stats.categories}</div>
            <div className="group-hover:text-purple-400 transition-colors">{t("nav.categories")}</div>
          </div>
          <div className="group cursor-pointer">
            <div className="font-bold text-teal-500 text-sm group-hover:scale-110 transition-transform">{stats.tags}</div>
            <div className="group-hover:text-teal-400 transition-colors">{t("nav.tags")}</div>
          </div>
        </div>
      </div>

      <Link
        href="/admin/login"
        className="block mt-4 text-xs text-gray-400 hover:text-pink-500 transition-colors"
      >
        🔒 {t("nav.admin")}
      </Link>
    </div>
  );
}