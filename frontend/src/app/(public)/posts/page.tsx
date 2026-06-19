"use client";

import { useEffect, useState, useCallback } from "react";
import { useTheme } from "@/contexts/theme";
import PageTransition from "@/components/anime/PageTransition";
import Pagination from "@/components/public/Pagination";
import { getPosts } from "@/lib/api/posts";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { PostSummary } from "@/types";

export default function PostsPage() {
  const { resolveComponent } = useTheme();
  const ThemePostCard = resolveComponent("post-card");
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const res = await getPosts(p, 10);
      if (res.success && res.data) {
        setPosts(res.data.items);
        setTotalPages(res.data.totalPages);
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(page); }, [page, load]);

  return (
    <PageTransition>
      <div className="max-w-[var(--max-width)] mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          📝 文章列表
        </h1>

        {loading ? (
          <LoadingSpinner />
        ) : posts.length === 0 ? (
          <div className="p-8 text-center text-gray-400 border-2 border-dashed border-pink-200 rounded-2xl">
            还没有文章~
          </div>
        ) : (
          <>
            {posts.map((post) => (
              <ThemePostCard key={post.id} post={post} />
            ))}
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </div>
    </PageTransition>
  );
}