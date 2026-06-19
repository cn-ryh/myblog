"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { verifyEmail } from "@/lib/api/auth";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("缺少验证令牌");
      return;
    }
    verifyEmail(token)
      .then((res) => {
        if (res.success) {
          setStatus("success");
          setMessage("邮箱验证成功！你现在可以登录了。");
        } else {
          setStatus("error");
          setMessage(res.error?.message || "验证失败");
        }
      })
      .catch((e: Error) => {
        setStatus("error");
        setMessage(e.message || "验证失败");
      });
  }, [token]);

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-2xl border border-pink-100 shadow-sm p-8 text-center">
        {status === "loading" && (
          <div className="space-y-4">
            <div className="animate-spin w-10 h-10 border-2 border-pink-400 border-t-transparent rounded-full mx-auto" />
            <p className="text-gray-600">正在验证邮箱...</p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-4">
            <span className="text-4xl">✅</span>
            <h1 className="text-xl font-bold text-gray-800">验证成功</h1>
            <p className="text-gray-600">{message}</p>
            <Link
              href="/login"
              className="inline-block px-6 py-2.5 bg-pink-500 text-white rounded-xl hover:bg-pink-600 transition-all"
            >
              去登录
            </Link>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-4">
            <span className="text-4xl">❌</span>
            <h1 className="text-xl font-bold text-gray-800">验证失败</h1>
            <p className="text-gray-600">{message}</p>
            <Link
              href="/"
              className="inline-block px-6 py-2.5 border border-pink-200 text-gray-600 rounded-xl hover:bg-pink-50 transition-all"
            >
              返回首页
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="animate-spin w-10 h-10 border-2 border-pink-400 border-t-transparent rounded-full mx-auto" />
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
