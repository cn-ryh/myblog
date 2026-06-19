"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useI18n } from "@/contexts/i18n";
import { useTheme } from "@/contexts/theme";
import { useAuth } from "@/contexts/auth";
import MarkdownRenderer from "@/components/public/MarkdownRenderer";
import TableOfContents from "@/components/anime/TableOfContents";
import PageTransition from "@/components/anime/PageTransition";
import LikeButton from "@/components/anime/LikeButton";
import FavoriteButton from "@/components/anime/FavoriteButton";
import CommentList, { type Comment } from "@/components/anime/CommentList";
import CommentForm from "@/components/anime/CommentForm";
import WeatherWidget from "@/components/anime/WeatherWidget";
import CalendarWidget from "@/components/anime/CalendarWidget";
import { getPostBySlug } from "@/lib/api/posts";
import { getPostInteractions, likePost, unlikePost, favoritePost, unfavoritePost } from "@/lib/api/interactions";
import { getCommentsByPostId, createComment } from "@/lib/api/comments";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { PostResponse } from "@/types";

function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("blog_visitor_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("blog_visitor_id", id);
  }
  return id;
}

export default function PostDetailPage() {
  const { t } = useI18n();
  const { resolveComponent } = useTheme();
  const { isAuthenticated } = useAuth();
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<PostResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [favorited, setFavorited] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [replyTarget, setReplyTarget] = useState<{ id: number; author: string } | null>(null);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const tagColors = ["bg-pink-100 text-pink-600", "bg-purple-100 text-purple-600", "bg-teal-100 text-teal-600", "bg-yellow-100 text-yellow-600"];

  const fetchInteractions = useCallback((postId: number) => {
    const visitorId = isAuthenticated ? undefined : getVisitorId();
    getPostInteractions(postId, visitorId)
      .then((res) => {
        if (res.success && res.data) {
          setLikeCount(res.data.likeCount);
          setLiked(res.data.liked);
          setFavorited(res.data.favorited);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const fetchComments = useCallback((postId: number) => {
    getCommentsByPostId(postId)
      .then((res) => {
        if (res.success && res.data) {
          setComments(res.data.map((c) => ({
            id: c.id,
            author: c.author,
            content: c.content,
            createdAt: c.createdAt,
            userId: c.userId,
            userDisplayName: c.userDisplayName,
            userAvatar: c.userAvatar,
            replies: c.replies?.map((r) => ({
              id: r.id,
              author: r.author,
              content: r.content,
              createdAt: r.createdAt,
              userId: r.userId,
              userDisplayName: r.userDisplayName,
              userAvatar: r.userAvatar,
            })),
          })));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!slug) return;
    getPostBySlug(slug)
      .then((res) => {
        if (res.success && res.data) {
          setPost(res.data);
          // Fetch interactions and comments once post is loaded
          fetchInteractions(res.data.id);
          fetchComments(res.data.id);
        } else {
          setError(t("post.notFound"));
        }
      })
      .catch((e: Error) => setError(e.message || t("post.loadFailed")))
      .finally(() => setLoading(false));
  }, [slug, fetchInteractions, fetchComments]);

  const handleLike = () => {
    if (!post) return;
    const visitorId = isAuthenticated ? undefined : getVisitorId();
    likePost(post.id, visitorId)
      .then((res) => {
        if (res.success && res.data) {
          setLiked(true);
          setLikeCount(res.data.likeCount);
        }
      })
      .catch(() => {
        setLiked(true);
        setLikeCount((c) => c + 1);
      });
  };

  const handleUnlike = () => {
    if (!post) return;
    const visitorId = isAuthenticated ? undefined : getVisitorId();
    unlikePost(post.id, visitorId)
      .then((res) => {
        if (res.success && res.data) {
          setLiked(false);
          setLikeCount(res.data.likeCount);
        }
      })
      .catch(() => {
        setLiked(false);
        setLikeCount((c) => Math.max(0, c - 1));
      });
  };

  const handleFavorite = () => {
    if (!post) return;
    const visitorId = isAuthenticated ? undefined : getVisitorId();
    favoritePost(post.id, visitorId)
      .then((res) => {
        if (res.success && res.data) {
          setFavorited(true);
        }
      })
      .catch(() => setFavorited(true));
  };

  const handleUnfavorite = () => {
    if (!post) return;
    const visitorId = isAuthenticated ? undefined : getVisitorId();
    unfavoritePost(post.id, visitorId)
      .then((res) => {
        if (res.success && res.data) {
          setFavorited(false);
        }
      })
      .catch(() => setFavorited(false));
  };

  const handleCommentSubmit = (data: { author?: string; email?: string; content: string }) => {
    if (!post) return;
    setCommentSubmitting(true);
    createComment({
      postId: post.id,
      author: data.author || "",
      email: data.email,
      content: data.content,
      parentId: replyTarget?.id,
    })
      .then((res) => {
        if (res.success && res.data) {
          const newComment: Comment = {
            id: res.data.id,
            author: res.data.author,
            content: res.data.content,
            createdAt: res.data.createdAt,
          };
          if (replyTarget) {
            setComments((prev) =>
              prev.map((c) =>
                c.id === replyTarget.id
                  ? { ...c, replies: [...(c.replies || []), newComment] }
                  : c
              )
            );
            setReplyTarget(null);
          } else {
            setComments((prev) => [newComment, ...prev]);
          }
        }
      })
      .catch(() => {
        // Optimistic fallback
        const fallbackComment: Comment = {
          id: Date.now(),
          author: data.author || "我",
          content: data.content,
          createdAt: new Date().toISOString(),
        };
        if (replyTarget) {
          setComments((prev) =>
            prev.map((c) =>
              c.id === replyTarget.id
                ? { ...c, replies: [...(c.replies || []), fallbackComment] }
                : c
            )
          );
          setReplyTarget(null);
        } else {
          setComments((prev) => [fallbackComment, ...prev]);
        }
      })
      .finally(() => setCommentSubmitting(false));
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="max-w-[var(--max-width)] mx-auto px-4 py-8">
        <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-2xl">{error}</div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <PageTransition>
      <div className="max-w-[var(--max-width)] mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8">
          {/* Main Content */}
          <article className="bg-white rounded-2xl border border-pink-100 overflow-hidden shadow-sm">
            {/* Cover Image */}
            {post.coverImage && (
              <div className="relative h-64 overflow-hidden">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              </div>
            )}

            <div className="p-8">
              {/* Title */}
              <h1 className="text-3xl font-bold text-gray-800 mb-4 leading-tight">
                {post.title}
              </h1>

              {/* Meta */}
              <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-6 pb-6 border-b border-pink-100">
                {post.publishedAt && (
                  <span className="flex items-center gap-1">
                    📅 {new Date(post.publishedAt).toLocaleDateString("zh-CN")}
                  </span>
                )}
                {post.category && (
                  <Link
                    href={`/categories/${post.category.slug}`}
                    className="flex items-center gap-1 text-pink-500 hover:underline"
                  >
                    📂 {post.category.name}
                  </Link>
                )}
              </div>

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6 pb-6 border-b border-pink-100">
                  {post.tags.map((tag, i) => (
                    <Link
                      key={tag.id}
                      href={`/tags/${tag.slug}`}
                      className={`inline-block px-3 py-1 text-xs rounded-full font-medium ${tagColors[i % tagColors.length]} hover:opacity-80 transition-opacity`}
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Summary */}
              {post.summary && (
                <div className="p-4 mb-6 bg-gradient-to-r from-pink-50 to-purple-50 border-l-4 border-pink-400 rounded-xl text-gray-600">
                  {post.summary}
                </div>
              )}

              {/* Content */}
              <div className="prose prose-pink max-w-none">
                {post.contentFormat === "MARKDOWN" ? (
                  <MarkdownRenderer content={post.content} />
                ) : (
                  <div dangerouslySetInnerHTML={{ __html: post.content }} />
                )}
              </div>

              {/* Interaction Bar */}
              <div className="mt-8 pt-6 border-t border-pink-100">
                <div className="flex flex-wrap items-center gap-3">
                  <LikeButton
                    count={likeCount}
                    liked={liked}
                    onLike={handleLike}
                    onUnlike={handleUnlike}
                  />
                  <FavoriteButton
                    favorited={favorited}
                    onFavorite={handleFavorite}
                    onUnfavorite={handleUnfavorite}
                  />
                </div>
              </div>

              {/* Back Button */}
              <div className="mt-4">
                <Link
                  href="/posts"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm rounded-xl border border-pink-200 text-gray-600 hover:bg-pink-50 hover:text-pink-600 transition-all"
                >
                  ← {t("post.back")}
                </Link>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-6">
            <TableOfContents content={post.content} />
            <WeatherWidget />
            <CalendarWidget />
          </aside>
        </div>

        {/* Comments Section */}
        <div className="mt-8 max-w-3xl">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-2xl">💬</span>
            <h2 className="text-xl font-bold text-gray-800">
              评论 ({comments.length})
            </h2>
          </div>

          <div className="mb-6">
            <CommentForm
              replyingTo={replyTarget}
              onCancelReply={() => setReplyTarget(null)}
              onSubmit={handleCommentSubmit}
            />
          </div>

          <CommentList
            comments={comments}
            onReply={(commentId) => {
              const comment = comments.find((c) => c.id === commentId);
              if (comment) {
                setReplyTarget({ id: commentId, author: comment.author });
              }
            }}
          />
        </div>
      </div>
    </PageTransition>
  );
}
