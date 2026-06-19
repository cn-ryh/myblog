"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/auth";
import { useI18n } from "@/contexts/i18n";
import Link from "next/link";

export default function AdminLoginPage() {
  const { login } = useAuth();
  const { t, locale, setLocale } = useI18n();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login({ username, password });
      // Use window.location to force a full page reload so auth state re-initializes from localStorage
      window.location.href = "/admin";
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center admin-bg-main">
      <div className="w-full max-w-sm admin-card border rounded-lg p-8 shadow-sm">
        <div className="flex justify-end mb-2">
          <button
            onClick={() => setLocale(locale === "zh-CN" ? "en" : "zh-CN")}
            className="text-xs admin-text-muted hover:text-[var(--color-primary)] transition-colors"
          >
            {locale === "zh-CN" ? "🌐 English" : "🌐 中文"}
          </button>
        </div>
        <h1 className="text-xl font-bold text-center mb-6">{t("admin.login.title")}</h1>

        {error && <div className="p-3 mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">{t("admin.login.username")}</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 admin-input border rounded-lg text-sm"
              placeholder="admin"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium mb-1">{t("admin.login.password")}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 admin-input border rounded-lg text-sm"
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2 admin-btn-primary rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {submitting ? t("common.loading") : t("admin.login.submit")}
          </button>
        </form>

        <div className="text-center mt-4">
          <Link href="/" className="text-xs admin-text-secondary hover:text-[var(--color-primary)]">
            {t("admin.login.back")}
          </Link>
        </div>
      </div>
    </div>
  );
}
