"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { resetPassword } from "@/lib/api/auth";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-pink-100 shadow-sm p-8 text-center space-y-4">
          <span className="text-4xl">❌</span>
          <h1 className="text-xl font-bold text-gray-800">无效的重置链接</h1>
          <p className="text-gray-600">缺少重置令牌，请重新申请密码重置。</p>
          <Link
            href="/forgot-password"
            className="inline-block px-6 py-2.5 border border-pink-200 text-gray-600 rounded-xl hover:bg-pink-50 transition-all"
          >
            重新申请
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 6) {
      setError("密码至少需要6个字符");
      return;
    }
    setLoading(true);
    try {
      await resetPassword(token, newPassword);
      router.push("/login?reset=success");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-2xl border border-pink-100 shadow-sm p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          🔐 重置密码
        </h1>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
            disabled={loading}
            className="w-full py-2.5 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 text-white rounded-xl font-medium transition-all"
          >
            {loading ? "重置中..." : "重置密码"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="animate-spin w-10 h-10 border-2 border-pink-400 border-t-transparent rounded-full mx-auto" />
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
}
