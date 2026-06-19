"use client";

import { useEffect, useState } from "react";
import PageTransition from "@/components/anime/PageTransition";
import FriendLinkCard, { type FriendLink } from "@/components/anime/FriendLinkCard";
import { getFriendLinks } from "@/lib/api/friends";
import { getPublicSettings } from "@/lib/api/settings";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

export default function FriendLinkPage() {
  const [friends, setFriends] = useState<FriendLink[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getFriendLinks(), getPublicSettings()])
      .then(([friendRes, setRes]) => {
        if (friendRes.success && friendRes.data && friendRes.data.length > 0) {
          setFriends(friendRes.data);
        }
        if (setRes.success && setRes.data) {
          setEmail(setRes.data["site_email"] || "");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <PageTransition>
      <div className="max-w-[var(--max-width)] mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🤝</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">友情链接</h1>
          <p className="text-gray-500 max-w-md mx-auto">
            这里是我的朋友们，欢迎交换友链~
          </p>
        </div>

        {/* Apply Info */}
        <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-100">
          <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
            📝 申请友链
          </h3>
          <p className="text-sm text-gray-600 mb-3">
            欢迎与我交换友链，请提供以下信息：
          </p>
          <ul className="text-sm text-gray-500 space-y-1 ml-4">
            <li>• 网站名称</li>
            <li>• 网站链接</li>
            <li>• 网站描述</li>
            <li>• 网站头像（可选）</li>
          </ul>
          <div className="mt-4 flex gap-3">
            <a
              href={`mailto:${email}`}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-400 to-purple-400 text-white text-sm font-medium hover:from-pink-500 hover:to-purple-500 transition-all hover:scale-105"
            >
              📧 发送邮件
            </a>
          </div>
        </div>

        {/* Friend Links Grid */}
        {friends.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {friends.map((friend) => (
              <FriendLinkCard key={friend.id} friend={friend} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400 border-2 border-dashed border-pink-200 rounded-2xl">
            <div className="text-5xl mb-3">🔗</div>
            <p>暂无友链，敬请期待~</p>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
