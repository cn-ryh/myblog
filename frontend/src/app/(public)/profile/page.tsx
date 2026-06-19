"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/auth";
import { changePassword, resendVerification } from "@/lib/api/auth";

export default function ProfilePage() {
  const { user, isAuthenticated, loading, updateProfile } = useAuth();
  const router = useRouter();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Password change
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);
  const [pwMessage, setPwMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login");
    }
  }, [loading, isAuthenticated, router]);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || "");
      setEmail(user.email || "");
      setBio(user.bio || "");
      setAvatar(user.avatar || "");
    }
  }, [user]);

  if (loading || !user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-64 bg-gray-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      await updateProfile({
        displayName: displayName || undefined,
        email: email || undefined,
        bio: bio || undefined,
        avatar: avatar || undefined,
      });
      setMessage({ type: "success", text: "个人资料已更新" });
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "更新失败" });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);
    if (newPassword.length < 6) {
      setPwMessage({ type: "error", text: "新密码至少需要6个字符" });
      return;
    }
    setChangingPw(true);
    try {
      await changePassword({ oldPassword, newPassword });
      setPwMessage({ type: "success", text: "密码已更改" });
      setOldPassword("");
      setNewPassword("");
    } catch (err: unknown) {
      setPwMessage({ type: "error", text: err instanceof Error ? err.message : "密码修改失败" });
    } finally {
      setChangingPw(false);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    try {
      await resendVerification();
      setMessage({ type: "success", text: "验证邮件已重新发送" });
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "发送失败" });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">👤 个人中心</h1>

      {/* Navigation tabs */}
      <div className="flex gap-2 mb-8">
        <Link
          href="/profile"
          className="px-4 py-2 bg-pink-500 text-white rounded-xl text-sm font-medium"
        >
          个人资料
        </Link>
        <Link
          href="/profile/likes"
          className="px-4 py-2 border border-pink-200 text-gray-600 rounded-xl text-sm hover:bg-pink-50 transition-all"
        >
          ❤️ 我的点赞
        </Link>
        <Link
          href="/profile/favorites"
          className="px-4 py-2 border border-pink-200 text-gray-600 rounded-xl text-sm hover:bg-pink-50 transition-all"
        >
          ⭐ 我的收藏
        </Link>
        <Link
          href="/profile/comments"
          className="px-4 py-2 border border-pink-200 text-gray-600 rounded-xl text-sm hover:bg-pink-50 transition-all"
        >
          💬 我的评论
        </Link>
      </div>

      {/* Profile Form */}
      <div className="bg-white rounded-2xl border border-pink-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">编辑资料</h2>

        {message && (
          <div
            className={`mb-4 p-3 rounded-xl text-sm ${
              message.type === "success"
                ? "bg-green-50 text-green-600 border border-green-200"
                : "bg-red-50 text-red-600 border border-red-200"
            }`}
          >
            {message.text}
          </div>
        )}

        {!user.emailVerified && (
          <div className="mb-4 p-3 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-xl text-sm flex items-center justify-between">
            <span>⚠️ 邮箱尚未验证</span>
            <button
              onClick={handleResendVerification}
              disabled={resending}
              className="text-yellow-600 underline hover:text-yellow-800 disabled:opacity-50"
            >
              {resending ? "发送中..." : "重新发送验证邮件"}
            </button>
          </div>
        )}

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              用户名
            </label>
            <input
              type="text"
              value={user.username}
              disabled
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              显示名称
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-pink-400 focus:ring-2 focus:ring-pink-100 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              邮箱
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-pink-400 focus:ring-2 focus:ring-pink-100 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              头像 URL
            </label>
            <input
              type="text"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-pink-400 focus:ring-2 focus:ring-pink-100 outline-none transition-all"
              placeholder="https://..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              个人简介
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-pink-400 focus:ring-2 focus:ring-pink-100 outline-none transition-all resize-none"
              placeholder="介绍一下自己..."
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 text-white rounded-xl font-medium transition-all"
          >
            {saving ? "保存中..." : "保存修改"}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-2xl border border-pink-100 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">修改密码</h2>

        {pwMessage && (
          <div
            className={`mb-4 p-3 rounded-xl text-sm ${
              pwMessage.type === "success"
                ? "bg-green-50 text-green-600 border border-green-200"
                : "bg-red-50 text-red-600 border border-red-200"
            }`}
          >
            {pwMessage.text}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              当前密码
            </label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-pink-400 focus:ring-2 focus:ring-pink-100 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              新密码
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-pink-400 focus:ring-2 focus:ring-pink-100 outline-none transition-all"
              placeholder="至少6个字符"
            />
          </div>

          <button
            type="submit"
            disabled={changingPw}
            className="px-6 py-2.5 bg-gray-700 hover:bg-gray-800 disabled:bg-gray-400 text-white rounded-xl font-medium transition-all"
          >
            {changingPw ? "修改中..." : "修改密码"}
          </button>
        </form>
      </div>
    </div>
  );
}
