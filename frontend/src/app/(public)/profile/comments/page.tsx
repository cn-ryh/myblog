"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/auth";
import { getMyComments } from "@/lib/api/user";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { CommentResponse } from "@/types";

export default function MyCommentsPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    getMyComments(page, pageSize)
      .then((res) => {
        if (res.success && res.data) {
          setComments(res.data.items || []);
          setTotal(res.data.total || 0);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isAuthenticated, page]);

  if (authLoading || !isAuthenticated) return <LoadingSpinner />;

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">💬 我的评论</h1>

      <div className="flex gap-2 mb-8">
        <Link href="/profile" className="px-4 py-2 border border-pink-200 text-gray-600 rounded-xl text-sm hover:bg-pink-50">个人资料</Link>
        <Link href="/profile/likes" className="px-4 py-2 border border-pink-200 text-gray-600 rounded-xl text-sm hover:bg-pink-50">我的点赞</Link>
        <Link href="/profile/favorites" className="px-4 py-2 border border-pink-200 text-gray-600 rounded-xl text-sm hover:bg-pink-50">我的收藏</Link>
        <Link href="/profile/comments" className="px-4 py-2 bg-pink-500 text-white rounded-xl text-sm font-medium">我的评论</Link>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : comments.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <span className="text-4xl">💭</span>
          <p className="mt-4">还没有发表过评论</p>
          <Link href="/posts" className="text-pink-500 hover:underline mt-2 inline-block">
            去看看文章
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="bg-white rounded-2xl border border-pink-100 shadow-sm p-5">
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                  <span>📝 评论了文章</span>
                  <span className="text-gray-300">·</span>
                  <span>{new Date(comment.createdAt).toLocaleDateString("zh-CN")}</span>
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
              </div>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i)}
                  className={`w-8 h-8 rounded-lg text-sm ${
                    i === page
                      ? "bg-pink-500 text-white"
                      : "border border-pink-200 text-gray-600 hover:bg-pink-50"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
