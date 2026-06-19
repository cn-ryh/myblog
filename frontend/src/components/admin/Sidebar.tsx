"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/contexts/i18n";

export default function AdminSidebar() {
  const pathname = usePathname();
  const { t, locale, setLocale } = useI18n();

  const menus = [
    { label: t("admin.sidebar.dashboard"), icon: "📊", route: "/admin" },
    { label: t("admin.sidebar.posts"), icon: "📝", route: "/admin/posts" },
    { label: t("admin.sidebar.categories"), icon: "📂", route: "/admin/categories" },
    { label: t("admin.sidebar.tags"), icon: "🏷️", route: "/admin/tags" },
    { label: t("admin.sidebar.settings"), icon: "⚙️", route: "/admin/settings" },
    { label: t("admin.sidebar.plugins"), icon: "🔌", route: "/admin/plugins" },
    { label: t("admin.sidebar.friends"), icon: "🔗", route: "/admin/friends" },
    { label: t("admin.sidebar.comments"), icon: "💬", route: "/admin/comments" },
  ];

  const isActive = (route: string) => pathname === route || pathname.startsWith(route + "/");

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-60 bg-[var(--color-sidebar)] text-[var(--color-sidebar-text)] flex flex-col z-50">
      <div className="p-4 border-b border-white/10">
        <Link href="/admin" className="text-lg font-bold text-white">Blog Admin</Link>
      </div>
      <nav className="flex-1 py-3">
        {menus.map((menu) => (
          <Link
            key={menu.route}
            href={menu.route}
            className={`flex items-center gap-3 px-5 py-2.5 text-sm transition-colors ${
              isActive(menu.route)
                ? "bg-[var(--color-sidebar-active)]/15 text-[var(--color-sidebar-active)] font-medium"
                : "hover:bg-white/5 hover:text-white"
            }`}
          >
            <span className="text-lg w-6 text-center">{menu.icon}</span>
            {menu.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10">
        <button
          onClick={() => setLocale(locale === "zh-CN" ? "en" : "zh-CN")}
          className="w-full text-xs px-3 py-1.5 rounded border border-white/20 text-[var(--color-sidebar-text)] hover:text-white transition-colors"
        >
          {locale === "zh-CN" ? "🌐 English" : "🌐 中文"}
        </button>
      </div>
    </aside>
  );
}
