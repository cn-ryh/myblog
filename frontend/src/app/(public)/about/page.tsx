"use client";

import PageTransition from "@/components/anime/PageTransition";
import { getPublicSettings } from "@/lib/api/settings";
import { getPosts } from "@/lib/api/posts";
import { getCategories } from "@/lib/api/categories";
import { getTags } from "@/lib/api/tags";
import type { SiteSettings } from "@/types";
import { useEffect, useState } from "react";

export default function AboutPage() {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [stats, setStats] = useState({ posts: 0, categories: 0, tags: 0 });
  const [loading, setLoading] = useState(true);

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
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return null;

  return (
    <PageTransition>
      <div className="max-w-[var(--max-width)] mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="relative inline-block">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-pink-300 via-purple-300 to-teal-300 mx-auto mb-4 flex items-center justify-center text-white text-5xl shadow-lg">
              🌸
            </div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-400 rounded-full border-4 border-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {settings["site_author"] || "Blogger"}
          </h1>
          <p className="text-lg text-gray-500">
            {settings["site_bio"] || "Full Stack Developer"}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { icon: "📝", label: "文章", value: stats.posts },
            { icon: "📂", label: "分类", value: stats.categories },
            { icon: "🏷️", label: "标签", value: stats.tags },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl border border-pink-100 p-4 text-center hover:shadow-md transition-shadow"
            >
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="font-bold text-gray-700">{stat.value}</div>
              <div className="text-xs text-gray-400">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Bio */}
        {settings["site_about_bio"] && (
          <div className="bg-white rounded-2xl border border-pink-100 p-6 mb-6">
            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
              👋 关于我
            </h3>
            <div className="text-gray-600 leading-relaxed whitespace-pre-wrap">
              {settings["site_about_bio"]}
            </div>
          </div>
        )}

        {/* Skills */}
        {settings["site_tech_stack"] && (
          <div className="bg-white rounded-2xl border border-pink-100 p-6 mb-6">
            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
              💻 技术栈
            </h3>
            <div className="flex flex-wrap gap-2">
              {settings["site_tech_stack"].split(",").map((skill: string) => (
                <span
                  key={skill.trim()}
                  className="px-3 py-1.5 rounded-full bg-pink-50 text-pink-600 text-sm font-medium hover:bg-pink-100 transition-colors"
                >
                  {skill.trim()}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Contact */}
        <div className="bg-white rounded-2xl border border-pink-100 p-6">
          <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
            📬 联系方式
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { icon: "📧", label: "Email", value: settings["site_email"] || "未设置", href: settings["site_email"] ? `mailto:${settings["site_email"]}` : null },
              { icon: "🐙", label: "GitHub", value: settings["github_url"] ? "查看主页" : "未设置", href: settings["github_url"] || null },
              { icon: "🐦", label: "Twitter", value: settings["twitter_url"] ? "关注我" : "未设置", href: settings["twitter_url"] || null },
              { icon: "💼", label: "Blog", value: "更多文章", href: "/posts" },
            ].filter((c) => c.href).map((contact) => (
              <a
                key={contact.label}
                href={contact.href!}
                className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-pink-50 transition-colors group"
              >
                <span className="text-xl">{contact.icon}</span>
                <div className="flex-1">
                  <div className="text-xs text-gray-400">{contact.label}</div>
                  <div className="text-sm text-gray-700 group-hover:text-pink-500 transition-colors">
                    {contact.value}
                  </div>
                </div>
                <span className="text-gray-400 group-hover:text-pink-500 group-hover:translate-x-1 transition-all">
                  →
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}