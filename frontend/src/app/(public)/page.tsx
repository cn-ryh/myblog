"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/contexts/i18n";
import { useTheme } from "@/contexts/theme";
import PageTransition from "@/components/anime/PageTransition";
import ProfileCard from "@/components/anime/ProfileCard";
import WeatherWidget from "@/components/anime/WeatherWidget";
import CalendarWidget from "@/components/anime/CalendarWidget";
import PostCard from "@/components/public/PostCard";
import { getPosts } from "@/lib/api/posts";
import { getCategories } from "@/lib/api/categories";
import { getPublicSettings } from "@/lib/api/settings";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { PostSummary, CategoryResponse, SiteSettings } from "@/types";

export default function HomePage() {
  const { t } = useI18n();
  const { resolveComponent } = useTheme();
  const ThemePostCard = resolveComponent("post-card");

  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getPosts(0, 5), getCategories(), getPublicSettings()])
      .then(([postRes, catRes, setRes]) => {
        if (postRes.success && postRes.data) setPosts(postRes.data.items);
        if (catRes.success && catRes.data) setCategories(catRes.data);
        if (setRes.success && setRes.data) setSettings(setRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <PageTransition>
      <div className="max-w-[var(--max-width)] mx-auto px-4">
        {/* Hero */}
        <section className="text-center py-12 bg-gradient-to-br from-pink-50 via-purple-50 to-teal-50 rounded-3xl mb-8">
          <h1 className="text-4xl font-bold mb-2 tracking-tight text-gray-800">
            {settings["site_title"] || t("home.welcome")}
          </h1>
          <p className="text-lg text-gray-500 max-w-lg mx-auto">
            {settings["site_description"] || t("home.subtitle")}
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-8 pb-12">
          {/* Main */}
          <section>
            <h2 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
              📝 {t("home.recent")}
            </h2>
            {posts.length === 0 ? (
              <div className="p-8 text-center text-gray-400 border-2 border-dashed border-pink-200 rounded-2xl">
                {t("home.noPosts")}
              </div>
            ) : (
              <>
                {posts.map((post) => (
                  <ThemePostCard key={post.id} post={post} />
                ))}
                <Link
                  href="/posts"
                  className="inline-flex items-center gap-2 mt-4 px-6 py-3 text-sm rounded-xl border border-pink-200 text-gray-600 hover:bg-pink-50 hover:text-pink-600 transition-all"
                >
                  {t("home.viewAll")}
                </Link>
              </>
            )}
          </section>

          {/* Sidebar */}
          <aside className="space-y-6">
            <ProfileCard />

            <div className="bg-white rounded-2xl border border-pink-100 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                📂 {t("nav.categories")}
              </h3>
              {categories.length === 0 ? (
                <p className="text-sm text-gray-400">{t("home.noCategories")}</p>
              ) : (
                <ul className="space-y-2">
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        href={`/categories/${cat.slug}`}
                        className="flex items-center justify-between text-sm text-pink-600 hover:text-pink-500 transition-colors group"
                      >
                        <span>{cat.name}</span>
                        <span className="text-xs text-gray-400 group-hover:text-pink-400">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <WeatherWidget />
            <CalendarWidget />
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}