"use client";

import { useAuth } from "@/contexts/auth";
import { useI18n } from "@/contexts/i18n";

export default function AdminHeader() {
  const { user, logout } = useAuth();
  const { t } = useI18n();

  const handleLogout = () => {
    logout();
    window.location.href = "/admin/login";
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 admin-card border-b">
      <div />
      <div className="flex items-center gap-4">
        <span className="text-sm admin-text-secondary">
          {user?.displayName || user?.username}
        </span>
        <button
          onClick={handleLogout}
          className="px-3 py-1.5 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-bg-hover, #f1f5f9)]"
        >
          {t("admin.logout")}
        </button>
      </div>
    </header>
  );
}
