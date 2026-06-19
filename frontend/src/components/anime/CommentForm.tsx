"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth";

interface CommentFormProps {
  onSubmit?: (data: { author?: string; email?: string; content: string }) => void;
  replyingTo?: { id: number; author: string } | null;
  onCancelReply?: () => void;
}

export default function CommentForm({ onSubmit, replyingTo, onCancelReply }: CommentFormProps) {
  const { user, isAuthenticated } = useAuth();
  const [author, setAuthor] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    if (!isAuthenticated && !author.trim()) return;

    setSubmitting(true);
    await onSubmit?.({
      author: isAuthenticated ? undefined : author.trim(),
      email: isAuthenticated ? undefined : email.trim() || undefined,
      content: content.trim(),
    });
    setSubmitting(false);
    setAuthor("");
    setEmail("");
    setContent("");
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-pink-100 p-5">
      <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
        💬 {replyingTo ? `回复 @${replyingTo.author}` : "发表评论"}
      </h3>

      {replyingTo && (
        <div className="mb-3 flex items-center gap-2">
          <span className="text-sm text-pink-500">正在回复：</span>
          <span className="text-sm font-medium text-gray-600">@{replyingTo.author}</span>
          <button
            type="button"
            onClick={onCancelReply}
            className="text-xs text-gray-400 hover:text-gray-500"
          >
            ✕ 取消
          </button>
        </div>
      )}

      {isAuthenticated && user ? (
        <div className="mb-3 text-sm text-gray-500">
          以 <span className="font-medium text-pink-500">{user.displayName}</span> 的身份评论
        </div>
      ) : (
        <div className="mb-3 text-xs text-gray-400">
          或{" "}
          <Link href="/login" className="text-pink-500 hover:underline">
            登录
          </Link>{" "}
          后评论可同步到个人中心
        </div>
      )}

      <div className="space-y-3">
        {!isAuthenticated && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="昵称 *"
              className="px-4 py-2.5 rounded-xl border border-pink-200 focus:border-pink-400 focus:outline-none transition-colors"
              required
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="邮箱（可选）"
              className="px-4 py-2.5 rounded-xl border border-pink-200 focus:border-pink-400 focus:outline-none transition-colors"
            />
          </div>
        )}

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="说点什么吧~"
          rows={4}
          className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-pink-400 focus:outline-none transition-colors resize-none"
          required
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || !content.trim() || (!isAuthenticated && !author.trim())}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-pink-400 to-purple-400 text-white font-medium hover:from-pink-500 hover:to-purple-500 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {submitting ? "发送中..." : "发表评论"}
          </button>
        </div>
      </div>
    </form>
  );
}
