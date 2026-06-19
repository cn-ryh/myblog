"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/contexts/i18n";
import { getAllPosts } from "@/lib/api/posts";
import { getCategories } from "@/lib/api/categories";
import { getTags } from "@/lib/api/tags";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { getPlugins } from "@/lib/api/plugins";

export default function AdminDashboardPage() {
  const { t } = useI18n();
  const [stats, setStats] = useState({ posts: 0, categories: 0, tags: 0, plugins: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAllPosts(0, 1), getCategories(), getTags(), getPlugins()])
      .then(([p, c, t, pl]) => {
        setStats({
          posts: p.success && p.data ? p.data.total : 0,
          categories: c.success && c.data ? c.data.length : 0,
          tags: t.success && t.data ? t.data.length : 0,
          plugins: pl.success && pl.data ? pl.data.length : 0,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: t("admin.totalPosts"), value: stats.posts, icon: "📝" },
    { label: t("admin.totalCategories"), value: stats.categories, icon: "📂" },
    { label: t("admin.totalTags"), value: stats.tags, icon: "🏷️" },
    { label: t("admin.totalPlugins"), value: stats.plugins, icon: "🔌" },
  ];

  return (
    <div>
      <h1 className="admin-page-title">{t("admin.dashboard")}</h1>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card) => (
            <div key={card.label} className="admin-card border rounded-lg p-6 text-center">
              <div className="text-3xl mb-2">{card.icon}</div>
              <div className="text-2xl font-bold text-[var(--color-primary)]">{card.value}</div>
              <div className="text-sm admin-text-secondary mt-1">{card.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
