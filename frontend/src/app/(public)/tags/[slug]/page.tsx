"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { useTheme } from "@/contexts/theme";
import PageTransition from "@/components/anime/PageTransition";
import Pagination from "@/components/public/Pagination";
import { getPostsByTag } from "@/lib/api/posts";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { getTags } from "@/lib/api/tags";
import type { PostSummary, TagResponse } from "@/types";

const TAG_COLORS = [
  "bg-pink-100 text-pink-600",
  "bg-purple-100 text-purple-600",
  "bg-teal-100 text-teal-600",
  "bg-yellow-100 text-yellow-600",
];

export default function TagPage() {
  const { slug } = useParams<{ slug: string }>();
  const { resolveComponent } = useTheme();
  const ThemePostCard = resolveComponent("post-card");
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [tagName, setTagName] = useState<string | null>(null);
  const [tagIndex, setTagIndex] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [tagRes, postRes] = await Promise.all([
        getTags(),
        getPostsByTag(slug, page),
      ]);
      if (tagRes.success && tagRes.data) {
        const tag = tagRes.data.find((t) => t.slug === slug);
        if (tag) {
          setTagName(tag.name);
          setTagIndex(tagRes.data.findIndex((t) => t.slug === slug) % TAG_COLORS.length);
        }
      }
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
            <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className={`px-4 py-1.5 rounded-full text-sm ${TAG_COLORS[tagIndex]}`}>
                #{tagName || slug}
              </span>
            </h1>

            {posts.length === 0 ? (
              <div className="p-8 text-center text-gray-400 border-2 border-dashed border-pink-200 rounded-2xl">
                这个标签下还没有文章~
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