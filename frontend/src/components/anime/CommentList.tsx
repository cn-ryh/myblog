"use client";

import { useState } from "react";
import Link from "next/link";

export interface Comment {
  id: number;
  author: string;
  avatar?: string;
  content: string;
  createdAt: string;
  userId?: number | null;
  userDisplayName?: string;
  userAvatar?: string;
  replies?: Comment[];
}

interface CommentListProps {
  comments: Comment[];
  onReply?: (commentId: number) => void;
}

export default function CommentList({ comments, onReply }: CommentListProps) {
  const [expandedComments, setExpandedComments] = useState<Set<number>>(new Set());

  const toggleReplies = (commentId: number) => {
    setExpandedComments((prev) => {
      const next = new Set(prev);
      if (next.has(commentId)) {
        next.delete(commentId);
      } else {
        next.add(commentId);
      }
      return next;
    });
  };

  if (comments.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400 border-2 border-dashed border-pink-200 rounded-2xl">
        <div className="text-4xl mb-2">💬</div>
        <p>还没有评论，快来抢沙发~</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <div key={comment.id} className="bg-white rounded-2xl border border-pink-100 p-4 hover:shadow-sm transition-shadow">
          <div className="flex items-start gap-3">
            {/* Avatar */}
            {comment.userAvatar ? (
              <img src={comment.userAvatar} alt="" className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-300 to-purple-300 flex items-center justify-center text-white font-bold flex-shrink-0">
                {(comment.userDisplayName || comment.avatar || comment.author).charAt(0)}
              </div>
            )}

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {comment.userId ? (
                  <Link
                    href={`/users/${comment.userDisplayName || comment.author}`}
                    className="font-medium text-pink-500 hover:underline"
                  >
                    {comment.userDisplayName || comment.author}
                  </Link>
                ) : (
                  <span className="font-medium text-gray-700">{comment.author}</span>
                )}
                <span className="text-xs text-gray-400">
                  {new Date(comment.createdAt).toLocaleDateString("zh-CN")}
                </span>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">{comment.content}</p>

              {/* Actions */}
              <div className="flex items-center gap-3 mt-2">
                <button
                  onClick={() => onReply?.(comment.id)}
                  className="text-xs text-pink-500 hover:text-pink-600 transition-colors"
                >
                  💬 回复
                </button>
                <button className="text-xs text-gray-400 hover:text-gray-500 transition-colors">
                  👍 点赞
                </button>
              </div>
            </div>
          </div>

          {/* Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4 pl-12 space-y-3">
              {comment.replies.slice(0, expandedComments.has(comment.id) ? comment.replies.length : 2).map((reply) => (
                <div key={reply.id} className="flex items-start gap-3">
                  {reply.userAvatar ? (
                    <img src={reply.userAvatar} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-300 to-cyan-300 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {(reply.userDisplayName || reply.avatar || reply.author).charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {reply.userId ? (
                        <Link
                          href={`/users/${reply.userDisplayName || reply.author}`}
                          className="font-medium text-pink-500 text-sm hover:underline"
                        >
                          {reply.userDisplayName || reply.author}
                        </Link>
                      ) : (
                        <span className="font-medium text-gray-600 text-sm">{reply.author}</span>
                      )}
                      <span className="text-xs text-gray-400">
                        {new Date(reply.createdAt).toLocaleDateString("zh-CN")}
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm">{reply.content}</p>
                  </div>
                </div>
              ))}

              {comment.replies.length > 2 && !expandedComments.has(comment.id) && (
                <button
                  onClick={() => toggleReplies(comment.id)}
                  className="text-xs text-pink-500 hover:text-pink-600 transition-colors pl-11"
                >
                  查看全部 {comment.replies.length} 条回复 ↓
                </button>
              )}

              {expandedComments.has(comment.id) && (
                <button
                  onClick={() => toggleReplies(comment.id)}
                  className="text-xs text-gray-400 hover:text-gray-500 transition-colors pl-11"
                >
                  收起回复 ↑
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}