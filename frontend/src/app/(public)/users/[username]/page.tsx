"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getUserByUsername } from "@/lib/api/user";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { UserProfileResponse } from "@/types";

export default function UserProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!username) return;
    getUserByUsername(username)
      .then((res) => {
        if (res.success && res.data) {
          setProfile(res.data);
        } else {
          setError("用户不存在");
        }
      })
      .catch(() => setError("加载失败"))
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-pink-100 shadow-sm p-8 text-center">
          <span className="text-4xl">😕</span>
          <h1 className="text-xl font-bold text-gray-800 mt-4">{error || "用户不存在"}</h1>
          <Link href="/" className="text-pink-500 hover:underline mt-2 inline-block">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl border border-pink-100 shadow-sm overflow-hidden">
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-pink-100 to-purple-100 p-8 text-center">
          {profile.avatar ? (
            <img
              src={profile.avatar}
              alt={profile.displayName}
              className="w-24 h-24 rounded-full mx-auto border-4 border-white shadow-sm object-cover"
            />
          ) : (
            <div className="w-24 h-24 rounded-full mx-auto bg-pink-200 flex items-center justify-center text-3xl font-bold text-pink-500 border-4 border-white shadow-sm">
              {(profile.displayName || profile.username).charAt(0).toUpperCase()}
            </div>
          )}
          <h1 className="text-2xl font-bold text-gray-800 mt-4">
            {profile.displayName}
          </h1>
          <p className="text-gray-500 text-sm mt-1">@{profile.username}</p>
          {profile.bio && (
            <p className="text-gray-600 mt-3 max-w-md mx-auto">{profile.bio}</p>
          )}
          <p className="text-xs text-gray-400 mt-3">
            加入于 {new Date(profile.createdAt).toLocaleDateString("zh-CN")}
          </p>
        </div>
      </div>
    </div>
  );
}
