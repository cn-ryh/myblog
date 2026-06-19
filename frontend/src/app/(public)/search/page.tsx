"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useI18n } from "@/contexts/i18n";
import { useTheme } from "@/contexts/theme";
import { searchPosts } from "@/lib/api/search";
import { getTags } from "@/lib/api/tags";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { PostSummary } from "@/types";

function SearchContent() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resolveComponent } = useTheme();
  const ThemePostCard = resolveComponent("post-card");

  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<PostSummary[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [suggestTags, setSuggestTags] = useState<string[]>([]);

  useEffect(() => {
    getTags()
      .then((res) => {
        if (res.success && res.data) {
          setSuggestTags(res.data.slice(0, 8).map((t: { name: string }) => t.name));
        }
      })
      .catch(() => {});
  }, []);

  const doSearch = (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setTotalResults(0);
      setSearched(false);
      return;
    }

    setLoading(true);
    setSearched(true);
    searchPosts(q, 0, 50)
      .then((res) => {
        if (res.success && res.data) {
          setResults(res.data.items);
          setTotalResults(res.data.total);
        } else {
          setResults([]);
          setTotalResults(0);
        }
      })
      .catch(() => {
        setResults([]);
        setTotalResults(0);
      })
      .finally(() => setLoading(false));
  };

  // Search on initial load if query param present
  useEffect(() => {
    if (initialQuery) {
      doSearch(initialQuery);
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query)}`);
    doSearch(query);
  };

  const handleTagClick = (tag: string) => {
    setQuery(tag);
    router.push(`/search?q=${encodeURIComponent(tag)}`);
    doSearch(tag);
  };

  return (
    <div className="max-w-[var(--max-width)] mx-auto px-4 py-8">
      {/* Search Box */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("nav.searchPlaceholder") || "输入关键词搜索文章..."}
            className="w-full px-6 py-4 rounded-2xl border-2 border-pink-200 focus:border-pink-400 focus:outline-none transition-colors text-lg bg-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-3 top-1/2 -translate-y-1/2 px-6 py-2 rounded-xl bg-gradient-to-r from-pink-400 to-purple-400 text-white font-medium hover:from-pink-500 hover:to-purple-500 transition-all hover:scale-105 disabled:opacity-50"
          >
            {loading ? "搜索中..." : "🔍 搜索"}
          </button>
        </div>
      </form>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      )}

      {/* Results */}
      {!loading && searched && (
        <div className="mb-4 text-sm text-gray-500">
          找到 <span className="font-bold text-pink-500">{totalResults}</span> 篇相关文章
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-gray-500 mb-2">没有找到相关文章</p>
          <p className="text-sm text-gray-400">试试其他关键词吧~</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="space-y-4">
          {results.map((post) => (
            <ThemePostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {!loading && !searched && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">✨</div>
          <p className="text-gray-500 mb-4">输入关键词开始搜索</p>
          <div className="flex flex-wrap justify-center gap-2 max-w-md mx-auto">
            <span className="text-xs text-gray-400">热门搜索：</span>
            {(suggestTags.length > 0 ? suggestTags : ["技术", "生活"]).map((tag) => (
              <button
                key={tag}
                onClick={() => handleTagClick(tag)}
                className="px-3 py-1 text-xs rounded-full bg-pink-50 text-pink-600 hover:bg-pink-100 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <SearchContent />
    </Suspense>
  );
}
