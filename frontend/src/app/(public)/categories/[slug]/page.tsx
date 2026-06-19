"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { useTheme } from "@/contexts/theme";
import PageTransition from "@/components/anime/PageTransition";
import Pagination from "@/components/public/Pagination";
import { getCategoryBySlug } from "@/lib/api/categories";
import { getPostsByCategory } from "@/lib/api/posts";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { CategoryResponse, PostSummary } from "@/types";

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { resolveComponent } = useTheme();
  const ThemePostCard = resolveComponent("post-card");
  const [category, setCategory] = useState<CategoryResponse | null>(null);
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, postRes] = await Promise.all([
        getCategoryBySlug(slug),
        getPostsByCategory(slug, page),
      ]);
      if (catRes.success && catRes.data) setCategory(catRes.data);
      if (postRes.success && postRes.data) {
        setPosts(postRes.data.items);
        setTotalPages(postRes.data.totalPages);
      }
    } catch {}
    setLoading(false);
  }, [slug, page]);

  useEffect(() => { load(); }, [load]);

  return (
    <PageTransition>
      <div className="max-w-[var(--max-width)] mx-auto px-4 py-8">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {category && (
              <div className="mb-6 p-6 rounded-2xl bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-100">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  📂 {category.name}
                </h1>
                {category.description && (
                  <p className="text-gray-500 mt-2">{category.description}</p>
                )}
              </div>
            )}

            {posts.length === 0 ? (
              <div className="p-8 text-center text-gray-400 border-2 border-dashed border-pink-200 rounded-2xl">
                这个分类下还没有文章~
              </div>
            ) : (
              <>
                {posts.map((post) => <ThemePostCard key={post.id} post={post} />)}
                <Pagination page={page} totalPages={totalPages} onChange={setPage} />
              </>
            )}
          </>
        )}
      </div>
    </PageTransition>
  );
}